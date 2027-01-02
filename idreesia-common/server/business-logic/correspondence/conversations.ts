import { Random } from 'meteor/random';

import {
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_NOTE_LENGTH,
  MessageDirection,
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  ConversationState,
  ConversationStateNames,
  type ConversationActionTypeValue,
  type ConversationStateValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceEntries,
  CorrespondenceConversations,
  type CorrespondenceEntryDocument,
  type CorrespondenceConversationDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { userNameResolver } from 'meteor/idreesia-common/server/business-logic/hr-common/user-names';

import { boundedText, correspondenceError, type ActingUser } from './internal';

/*
 * Conversations: everything about one matter, which can have several issue
 * categories. A person can have any number of them, also about the same category.
 * When they get in touch again, that is either a new one or a note on one that waits
 * for a response. Once closed, a conversation stays closed.
 *
 * A conversation's state says what it is waiting for. Its timeline is made of messages
 * and of the actions taken on it, and is the full record of how it was handled. So:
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
  [ConversationState.CLOSED]: [],
};

export async function getConversation(_id: string): Promise<Conversation> {
  const conversation = await CorrespondenceConversations.findOneAsync({ _id: { $eq: _id } });
  if (!conversation) throw correspondenceError('NOT_FOUND', 'That conversation was not found.');
  return conversation as Conversation;
}

/** The conversations about a person's issues and those they reported, latest activity first. */
export const listPersonConversations = async (personId: string) =>
  (await CorrespondenceConversations.find(
    { $or: [{ personWithIssueId: { $eq: personId } }, { personReportingId: { $eq: personId } }] },
    { sort: { lastActivityAt: -1, _id: 1 } }
  ).fetchAsync()) as Conversation[];

/**
 * The conversations about a person's own issues that aren't closed, latest activity
 * first. To choose from when they get in touch.
 */
export const listActiveConversations = async (personWithIssueId: string) =>
  (await CorrespondenceConversations.find(
    { personWithIssueId: { $eq: personWithIssueId }, state: { $ne: ConversationState.CLOSED } },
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
    | 'direction'
    | 'text'
    | 'messageDate'
    | 'actionType'
    | 'urduText'
    | 'englishText'
    | 'urduNote'
    | 'englishNote'
    | 'details'
  >
> &
  Pick<CorrespondenceEntryDocument, 'kind'>;

type Removable =
  'closedAt' | 'callerFollowedUpAt' | 'informationRequest' | 'followUpAfter' | 'followUpDate';

/** Null removes a value. */
export type ConversationChanges = Partial<Pick<Conversation, 'state' | 'stateSince'>> & {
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
      followUpAfter: null,
      ...changes,
    }
  );
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

/** A message with one text, as Markdown. */
export function cleanMessage(messageText: string): string {
  const text = boundedText(messageText, 'The message', MAX_CONVERSATION_MESSAGE_LENGTH);
  if (!text) throw correspondenceError('BAD_USER_INPUT', 'Enter a message.');
  return text;
}

/** Markdown in Urdu, English or both. They are kept apart, and shown together. */
export interface TextsInput {
  urduText?: string | null;
  englishText?: string | null;
}

/** The texts that are there. */
export function cleanTexts({ urduText, englishText }: TextsInput, what: string) {
  const urdu = boundedText(urduText, `The Urdu ${what}`, MAX_CONVERSATION_MESSAGE_LENGTH);
  const english = boundedText(englishText, `The English ${what}`, MAX_CONVERSATION_MESSAGE_LENGTH);
  return { ...(urdu ? { urduText: urdu } : {}), ...(english ? { englishText: english } : {}) };
}

/** Answers and letters have one text. What a caller said has one in each language. */
export type Message = Pick<NewEntry, 'text' | 'urduText' | 'englishText'>;

export const isEmptyMessage = (message: Message) => !Object.keys(message).length;

/** Adds what the person said to a conversation. Runs in the caller's transaction. */
export const recordMessage = (
  conversation: Conversation,
  message: Message,
  user: ActingUser,
  details?: Record<string, unknown>
) =>
  recordEntry(
    conversation,
    {
      kind: ConversationEntryKind.MESSAGE,
      direction: MessageDirection.RECEIVED,
      ...message,
      messageDate: new Date(),
      ...(details ? { details } : {}),
    },
    { type: 'user', user }
  );

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/** A note, as Markdown. In Urdu, English or both, which are kept apart and shown together. */
export interface NoteInput {
  urduNote?: string | null;
  englishNote?: string | null;
}

/** The texts of the note that are there. */
export function cleanNote(
  { urduNote, englishNote }: NoteInput,
  what = 'note',
  maxLength = MAX_CONVERSATION_NOTE_LENGTH
) {
  const urdu = boundedText(urduNote, `The Urdu ${what}`, maxLength);
  const english = boundedText(englishNote, `The English ${what}`, maxLength);
  return { ...(urdu ? { urduNote: urdu } : {}), ...(english ? { englishNote: english } : {}) };
}

/** A note that can't be left out. */
export function requireNote(note: NoteInput, problem: string, what?: string, maxLength?: number) {
  const cleaned = cleanNote(note, what, maxLength);
  if (!Object.keys(cleaned).length) throw correspondenceError('BAD_USER_INPUT', problem);
  return cleaned;
}

/** Adds notes for the team to an active conversation. Doesn't change its state. */
export async function addNotes(
  { conversationId, ...notes }: NoteInput & { conversationId: string },
  user: ActingUser
) {
  const note = requireNote(notes, 'Enter the notes.');
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireActive(conversation);
    await recordEntry(
      conversation,
      { kind: ConversationEntryKind.ACTION, actionType: ConversationActionType.NOTES_ADDED, ...note },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

export interface ConversationActionInput extends NoteInput {
  conversationId: string;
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
    version,
    ...note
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
      { actionType: ConversationActionType.CLOSED, ...cleanedNote },
      actor
    );
    return getConversation(conversationId);
  });
}

/**
 * Records that the person called again about a conversation that isn't closed, with what
 * they said, if anything. One waiting for a followup then waits for a response.
 */
export async function recordCallerFollowUp(
  { conversationId, ...texts }: TextsInput & { conversationId: string },
  user: ActingUser
) {
  const message = cleanTexts(texts, 'message');
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireActive(conversation);
    const actor = { type: 'user' as const, user };
    const actionType = ConversationActionType.CALLER_FOLLOWED_UP;
    const changes = { callerFollowedUpAt: new Date() };
    if (conversation.state === ConversationState.PENDING_FOLLOWUP) {
      await moveToState(
        conversation,
        ConversationState.PENDING_RESPONSE,
        { actionType },
        actor,
        changes
      );
    } else {
      await recordEntry(
        conversation,
        { kind: ConversationEntryKind.ACTION, actionType },
        actor,
        changes
      );
    }
    if (!isEmptyMessage(message)) {
      await recordMessage(await getConversation(conversationId), message, user);
    }
    return getConversation(conversationId);
  });
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** The names of users by id. */
export async function namesOfUsers(userIds: string[]) {
  const ids = [...new Set(userIds)];
  const users = ids.length ? await Users.find({ _id: { $in: ids } }).fetchAsync() : [];
  const nameOf = await userNameResolver(users);
  return new Map(users.map(user => [user._id as string, nameOf(user) || user.username]));
}

/** The whole timeline, oldest first, with who each entry is by. */
export async function getTimeline(conversationId: string) {
  const entries = await CorrespondenceEntries.find(
    { conversationId },
    { sort: { sequence: 1 } }
  ).fetchAsync();

  const names = await namesOfUsers(entries.flatMap(entry => entry.createdBy ?? []));

  return entries.map(entry => ({
    ...entry,
    ...(entry.details ?? {}),
    createdByName: entry.createdBy ? names.get(entry.createdBy) : undefined,
  }));
}
