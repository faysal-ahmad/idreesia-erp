import { Random } from 'meteor/random';

import {
  CorrespondenceFileStatus,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_NOTE_LENGTH,
  MESSAGE_DIRECTIONS,
  MessageDirection,
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  ConversationState,
  ConversationStateNames,
  type MessageDirectionValue,
  type ConversationActionTypeValue,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceConversations,
  type CorrespondenceEntryDocument,
  type CorrespondenceConversationDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { userNameResolver } from 'meteor/idreesia-common/server/business-logic/hr-common/user-names';

import { attachFiles, cleanFileIds } from './files';
import {
  boundedText,
  correspondenceError,
  isDuplicateKey,
  parseDate,
  type ActingUser,
} from './internal';
import { resolveIssueCategories } from './issue-categories';

/*
 * Conversations: everything between us and one person about one issue
 * category. There is only one for both. When the person gets in touch about it
 * again, it is reopened and continues.
 *
 * A conversation's state says what it is waiting for, and an inbox lists the conversations
 * in its state. Its timeline is made of messages and of the actions taken on
 * it, and is the full record of how it was handled. So:
 * - every change goes through `recordEntry`, which saves the change and its
 *   entry together, in one transaction;
 * - every change of state goes through `moveToState`;
 * - nothing here changes or removes an entry.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Who does something: a user, or the system (automatic closing). */
export type ConversationActor = { type: 'user'; user: ActingUser } | { type: 'system' };

export type Conversation = CorrespondenceConversationDocument & { _id: string };

const ALLOWED_STATE_CHANGES: Record<ConversationStateValue, ConversationStateValue[]> = {
  [ConversationState.PENDING_RESPONSE]: [
    ConversationState.INFORMATION_REQUESTED,
    ConversationState.RESPONSE_AVAILABLE,
    ConversationState.CLOSED,
  ],
  [ConversationState.INFORMATION_REQUESTED]: [
    ConversationState.PENDING_RESPONSE,
    ConversationState.CLOSED,
  ],
  [ConversationState.RESPONSE_AVAILABLE]: [
    ConversationState.PENDING_RESPONSE,
    ConversationState.PENDING_FOLLOWUP,
    ConversationState.CLOSED,
  ],
  [ConversationState.PENDING_FOLLOWUP]: [
    // Only when the person calls. Our own follow-up never asks for a response.
    ConversationState.PENDING_RESPONSE,
    // Another date.
    ConversationState.PENDING_FOLLOWUP,
    ConversationState.CLOSED,
  ],
  [ConversationState.CLOSED]: [ConversationState.PENDING_RESPONSE],
};

export async function getConversation(_id: string): Promise<Conversation> {
  const conversation = await CorrespondenceConversations.findOneAsync({ _id: { $eq: _id } });
  if (!conversation) throw correspondenceError('NOT_FOUND', 'That conversation was not found.');
  return conversation as Conversation;
}

/** The person's conversations, latest activity first. */
export const listCustomerConversations = async (customerId: string) =>
  (await CorrespondenceConversations.find(
    { customerId },
    { sort: { lastActivityAt: -1, _id: 1 } }
  ).fetchAsync()) as Conversation[];

const changedByOthers = () =>
  correspondenceError(
    'CONFLICT',
    'This was changed by someone else. Check the latest messages and try again.'
  );

/**
 * The conversation, refused if it changed since the caller last saw it. For the
 * actions decided on what the conversation looked like.
 */
export async function getUnchangedConversation(_id: string, version: number) {
  const conversation = await getConversation(_id);
  if (conversation.version !== version) throw changedByOthers();
  return conversation;
}

/** Refuses the conversation unless it is in one of the states. */
export const requireState = (conversation: Conversation, ...states: ConversationStateValue[]) => {
  if (states.includes(conversation.state)) return;
  throw correspondenceError(
    'CONFLICT',
    conversation.state === ConversationState.CLOSED
      ? 'This conversation has been closed.'
      : `This can't be done while it is ${ConversationStateNames[conversation.state]}.`
  );
};

export const requireActive = (conversation: Conversation) =>
  requireState(
    conversation,
    ConversationState.PENDING_RESPONSE,
    ConversationState.INFORMATION_REQUESTED,
    ConversationState.RESPONSE_AVAILABLE,
    ConversationState.PENDING_FOLLOWUP
  );

type NewEntry = Partial<
  Pick<
    CorrespondenceEntryDocument,
    'direction' | 'text' | 'messageDate' | 'actionType' | 'note' | 'details'
  >
> &
  Pick<CorrespondenceEntryDocument, 'kind'>;

type Removable =
  'closedAt' | 'callerFollowedUpAt' | 'informationRequest' | 'followUpAfter' | 'followUpDate';

/** Null removes a value. */
export type ConversationChanges = Partial<
  Pick<Conversation, 'issueCategoryId' | 'state' | 'stateSince'>
> & {
  [Key in Removable]?: Conversation[Key] | null;
};

/**
 * Applies changes to a conversation and adds the timeline entry for them. The only
 * way a conversation changes. Runs in the caller's transaction and returns the id of
 * the entry.
 */
export async function recordEntry(
  conversation: Conversation,
  entry: NewEntry,
  actor: ConversationActor,
  changes: ConversationChanges = {}
): Promise<string> {
  const now = new Date();
  const sequence = conversation.version + 1;
  const given = Object.entries(changes).filter(([, value]) => value !== undefined);
  const removed = given.filter(([, value]) => value === null).map(([key]) => [key, '']);
  const updated = await CorrespondenceConversations.updateAsync(
    { _id: conversation._id, version: conversation.version },
    {
      $set: {
        ...Object.fromEntries(given.filter(([, value]) => value !== null)),
        version: sequence,
        lastActivityAt: now,
        updatedAt: now,
        ...(actor.type === 'user' ? { updatedBy: actor.user._id } : {}),
      },
      ...(removed.length ? { $unset: Object.fromEntries(removed) } : {}),
    }
  );
  if (!updated) throw changedByOthers();

  const _id = Random.id();
  await CorrespondenceEntries.insertAsync({
    _id,
    ...entry,
    conversationId: conversation._id,
    sequence,
    actorType: actor.type === 'user' ? ConversationActorType.USER : ConversationActorType.SYSTEM,
    createdAt: now,
    ...(actor.type === 'user' ? { createdBy: actor.user._id } : {}),
  });
  return _id;
}

type StateEntry = Omit<NewEntry, 'kind' | 'actionType'> & {
  actionType: ConversationActionTypeValue;
};

/**
 * Gives a conversation another state, with the action that did it. What belongs to
 * the state it leaves is removed. The only way the state changes.
 */
export async function moveToState(
  conversation: Conversation,
  state: ConversationStateValue,
  { details, ...entry }: StateEntry,
  actor: ConversationActor,
  changes: ConversationChanges = {}
): Promise<string> {
  if (!ALLOWED_STATE_CHANGES[conversation.state].includes(state)) {
    throw correspondenceError(
      'CONFLICT',
      `This is ${ConversationStateNames[conversation.state]}, so it can't become ${ConversationStateNames[state]}.`
    );
  }
  const now = new Date();
  // A followup is set for one response.
  const endsResponse =
    state === ConversationState.CLOSED || state === ConversationState.PENDING_FOLLOWUP;
  return recordEntry(
    conversation,
    {
      ...entry,
      kind: ConversationEntryKind.ACTION,
      details: { ...details, fromState: conversation.state, toState: state },
    },
    actor,
    {
      state,
      stateSince: now,
      closedAt: state === ConversationState.CLOSED ? now : null,
      callerFollowedUpAt: null,
      informationRequest: null,
      followUpDate: null,
      ...(endsResponse ? { followUpAfter: null } : {}),
      ...changes,
    }
  );
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export interface MessageInput {
  direction: MessageDirectionValue;
  text?: string | null;
  /** When it was received or sent; now if left out. */
  messageDate?: string | number | Date | null;
  /** Files uploaded beforehand (see files.ts). */
  fileIds?: string[] | null;
}

export function cleanMessage(input: MessageInput) {
  if (!MESSAGE_DIRECTIONS.includes(input.direction)) {
    throw correspondenceError('BAD_USER_INPUT', 'Say whether the message was received or sent.');
  }
  const text = boundedText(input.text, 'The message', MAX_CONVERSATION_MESSAGE_LENGTH);
  const fileIds = cleanFileIds(input.fileIds);
  if (!text && !fileIds.length) {
    throw correspondenceError('BAD_USER_INPUT', 'Enter a message or add a file.');
  }
  const messageDate = parseDate(input.messageDate) ?? new Date();
  // A minute's grace, for a browser clock that runs slightly ahead.
  if (messageDate.getTime() > Date.now() + 60_000) {
    throw correspondenceError('BAD_USER_INPUT', "The message date can't be in the future.");
  }
  return { direction: input.direction, text, messageDate, fileIds };
}

/** Adds a message to a conversation. Runs in the caller's transaction. */
export async function recordMessage(
  conversation: Conversation,
  { fileIds, ...message }: ReturnType<typeof cleanMessage>,
  user: ActingUser
) {
  const entryId = await recordEntry(
    conversation,
    { kind: ConversationEntryKind.MESSAGE, ...message },
    { type: 'user', user }
  );
  await attachFiles(fileIds, { conversationId: conversation._id, entryId }, user);
}

/** Adds a message to an active conversation. Doesn't change its state. */
export async function addMessage(conversationId: string, input: MessageInput, user: ActingUser) {
  const message = cleanMessage(input);
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireActive(conversation);
    await recordMessage(conversation, message, user);
    return getConversation(conversationId);
  });
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const cleanNote = (note?: string | null) =>
  boundedText(note, 'The note', MAX_CONVERSATION_NOTE_LENGTH);

/** A note that can't be left out. */
export function requireNote(note: string | null | undefined, problem: string): string {
  const cleaned = cleanNote(note);
  if (!cleaned) throw correspondenceError('BAD_USER_INPUT', problem);
  return cleaned;
}

/** Adds an internal note to an active conversation. */
export async function addNote(conversationId: string, text: string, user: ActingUser) {
  const note = requireNote(text, 'Enter a note.');
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireActive(conversation);
    await recordEntry(
      conversation,
      { kind: ConversationEntryKind.ACTION, actionType: ConversationActionType.NOTE_ADDED, note },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

export interface ConversationActionInput {
  conversationId: string;
  note?: string | null;
  /** What the user saw, so that they don't act over a message they haven't read. */
  version: number;
}

/**
 * Closes a conversation, by hand (a user) or automatically (the system, which can
 * leave out the version).
 */
export async function closeConversation(
  {
    conversationId,
    note,
    version,
  }: Omit<ConversationActionInput, 'version'> & { version?: number },
  actor: ConversationActor
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const conversation =
      version === undefined
        ? await getConversation(conversationId)
        : await getUnchangedConversation(conversationId, version);
    requireActive(conversation);
    await moveToState(
      conversation,
      ConversationState.CLOSED,
      { actionType: ConversationActionType.CLOSED, ...(cleanedNote ? { note: cleanedNote } : {}) },
      actor
    );
    return getConversation(conversationId);
  });
}

/** Makes a closed conversation wait for a response again. */
export async function reopenConversation(
  { conversationId, note, version }: ConversationActionInput,
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    if (conversation.state !== ConversationState.CLOSED) {
      throw correspondenceError('CONFLICT', 'This conversation is already open.');
    }
    await moveToState(
      conversation,
      ConversationState.PENDING_RESPONSE,
      {
        actionType: ConversationActionType.REOPENED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
      },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

/** What the person said when they called, if anything. */
export const cleanCallText = (text?: string | null) =>
  text?.trim() ? cleanMessage({ direction: MessageDirection.RECEIVED, text }) : null;

/**
 * Records on a conversation that the person called again, with what they said, if
 * anything. A closed conversation, and one waiting for a followup, then waits for a
 * response. Runs in the caller's transaction.
 */
export async function applyCallerFollowUp(
  conversation: Conversation,
  message: ReturnType<typeof cleanCallText>,
  user: ActingUser
) {
  const actor = { type: 'user' as const, user };
  const actionType = ConversationActionType.CALLER_FOLLOWED_UP;
  const callerFollowedUpAt = new Date();
  if (conversation.state === ConversationState.PENDING_FOLLOWUP) {
    await moveToState(conversation, ConversationState.PENDING_RESPONSE, { actionType }, actor, {
      callerFollowedUpAt,
    });
  } else {
    await recordEntry(conversation, { kind: ConversationEntryKind.ACTION, actionType }, actor, {
      callerFollowedUpAt,
    });
  }
  if (conversation.state === ConversationState.CLOSED) {
    await moveToState(
      await getConversation(conversation._id),
      ConversationState.PENDING_RESPONSE,
      { actionType: ConversationActionType.REOPENED },
      actor,
      { callerFollowedUpAt }
    );
  }
  if (message) await recordMessage(await getConversation(conversation._id), message, user);
}

/** The same, for one conversation. */
export async function recordCallerFollowUp(
  { conversationId, text }: { conversationId: string; text?: string | null },
  user: ActingUser
) {
  const message = cleanCallText(text);
  return runInTransaction(async () => {
    await applyCallerFollowUp(await getConversation(conversationId), message, user);
    return getConversation(conversationId);
  });
}

/**
 * Corrects what a conversation is about, also once it is closed. The person can't
 * already have a conversation about that.
 */
export async function changeConversationCategory(
  {
    conversationId,
    issueCategoryId,
    version,
  }: { conversationId: string; issueCategoryId: string; version: number },
  user: ActingUser
) {
  try {
    return await runInTransaction(async () => {
      const conversation = await getUnchangedConversation(conversationId, version);
      if (conversation.issueCategoryId === issueCategoryId) return conversation;
      const [from] = await resolveIssueCategories(
        [conversation.issueCategoryId],
        [conversation.issueCategoryId]
      );
      const [to] = await resolveIssueCategories([issueCategoryId]);
      const existing = await CorrespondenceConversations.findOneAsync({
        customerId: conversation.customerId,
        issueCategoryId,
      });
      if (existing) {
        throw correspondenceError(
          'CONFLICT',
          `This person already has a conversation about ${to.name} (${existing.conversationNumber}). Record it there, and close this one with a note.`
        );
      }
      await recordEntry(
        conversation,
        {
          kind: ConversationEntryKind.ACTION,
          actionType: ConversationActionType.CATEGORY_CHANGED,
          details: {
            fromCategoryId: from._id,
            fromCategoryName: from.name,
            toCategoryId: to._id,
            toCategoryName: to.name,
          },
        },
        { type: 'user', user },
        { issueCategoryId }
      );
      return getConversation(conversationId);
    });
  } catch (error) {
    // A conversation about it was started at the same moment.
    if (isDuplicateKey(error)) throw changedByOthers();
    throw error;
  }
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** The whole timeline, oldest first, with each entry's files and who it is by. */
export async function getTimeline(conversationId: string) {
  const entries = await CorrespondenceEntries.find(
    { conversationId },
    { sort: { sequence: 1 } }
  ).fetchAsync();
  const files = await CorrespondenceFiles.find(
    { conversationId, status: CorrespondenceFileStatus.ATTACHED },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();

  const userIds = [
    ...new Set(entries.flatMap(entry => (entry.createdBy ? [entry.createdBy] : []))),
  ];
  const users = userIds.length ? await Users.find({ _id: { $in: userIds } }).fetchAsync() : [];
  const nameOf = await userNameResolver(users);
  const names = new Map(users.map(user => [user._id as string, nameOf(user) || user.username]));

  return entries.map(entry => ({
    ...entry,
    ...(entry.details ?? {}),
    createdByName: entry.createdBy ? names.get(entry.createdBy) : undefined,
    files: files.filter(file => file.entryId === entry._id),
  }));
}
