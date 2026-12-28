import { Random } from 'meteor/random';

import {
  ConversationActionType,
  ConversationActorType,
  ConversationEntryKind,
  ConversationStatus,
  CorrespondenceFileStatus,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MAX_CONVERSATION_NOTE_LENGTH,
  MESSAGE_DIRECTIONS,
  MessageDirection,
  type ConversationActionTypeValue,
  type ConversationStatusValue,
  type MessageDirectionValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceConversations,
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceInboxes,
  CorrespondenceThreads,
  type CorrespondenceConversationDocument,
  type CorrespondenceEntryDocument,
  type CorrespondenceThreadDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { userNameResolver } from 'meteor/idreesia-common/server/business-logic/hr-common/user-names';

import { attachFiles, cleanFileIds } from './files';
import { getInbox, requireActiveInbox } from './inboxes';
import { boundedText, correspondenceError, parseDate, type ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';

/*
 * The threads of conversations, one for each issue category. A thread is in
 * one inbox, and is forwarded, closed and reopened on its own. Its timeline is
 * made of messages and of the actions taken on it, and is the full record of
 * how it was handled. So:
 * - every change goes through `recordEntry`, which saves the change and its
 *   entry together, in one transaction;
 * - nothing here changes or removes an entry.
 *
 * A conversation is closed with its last active thread. After that, nothing
 * more is added to it and its threads can't be reopened.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Who does something: a user, or the system (automatic closing). */
export type ConversationActor =
  | { type: 'user'; user: ActingUser }
  | { type: 'system' };

export type Conversation = CorrespondenceConversationDocument & { _id: string };
export type Thread = CorrespondenceThreadDocument & { _id: string };

const ALLOWED_STATUS_CHANGES: Record<ConversationStatusValue, ConversationStatusValue[]> = {
  [ConversationStatus.ACTIVE]: [ConversationStatus.CLOSED],
  // Only while its conversation is active.
  [ConversationStatus.CLOSED]: [ConversationStatus.ACTIVE],
};

export async function getConversation(_id: string): Promise<Conversation> {
  const conversation = await CorrespondenceConversations.findOneAsync({ _id: { $eq: _id } });
  if (!conversation) throw correspondenceError('NOT_FOUND', 'That conversation was not found.');
  return conversation as Conversation;
}

export async function getActiveConversation(_id: string): Promise<Conversation> {
  const conversation = await getConversation(_id);
  if (conversation.status !== ConversationStatus.ACTIVE) {
    throw correspondenceError('CONFLICT', 'This conversation has been closed.');
  }
  return conversation;
}

export async function getThread(_id: string): Promise<Thread> {
  const thread = await CorrespondenceThreads.findOneAsync({ _id: { $eq: _id } });
  if (!thread) throw correspondenceError('NOT_FOUND', 'That message thread was not found.');
  return thread as Thread;
}

/** The threads of a conversation, in the order they were added. */
export const listThreads = async (conversationId: string) =>
  (await CorrespondenceThreads.find(
    { conversationId },
    { sort: { position: 1 } }
  ).fetchAsync()) as Thread[];

const changedByOthers = () =>
  correspondenceError(
    'CONFLICT',
    'This was changed by someone else. Check the latest messages and try again.'
  );

/**
 * The thread, refused if it changed since the caller last saw it. For the
 * actions decided on what the thread looked like.
 */
export async function getUnchangedThread(_id: string, version: number) {
  const thread = await getThread(_id);
  if (thread.version !== version) throw changedByOthers();
  return thread;
}

export const requireActive = (thread: CorrespondenceThreadDocument) => {
  if (thread.status !== ConversationStatus.ACTIVE) {
    throw correspondenceError('CONFLICT', 'This message thread has been closed.');
  }
};

type NewEntry = Partial<
  Pick<
    CorrespondenceEntryDocument,
    'direction' | 'text' | 'messageDate' | 'actionType' | 'note' | 'details'
  >
> &
  Pick<CorrespondenceEntryDocument, 'kind'>;

type ThreadChanges = Partial<
  Pick<Thread, 'inboxId' | 'issueCategoryId' | 'status' | 'closedAt'>
> & {
  /** Null removes it. */
  informationRequest?: Thread['informationRequest'] | null;
};

const updatedByActor = (actor: ConversationActor, now: Date) => ({
  updatedAt: now,
  ...(actor.type === 'user' ? { updatedBy: actor.user._id } : {}),
});

/**
 * Applies changes to a thread and adds the timeline entry for them. The only
 * way a thread changes. Runs in the caller's transaction and returns the id of
 * the entry.
 *
 * It also updates the conversation. Besides its last activity, that makes
 * simultaneous changes to its threads run one after the other, so that closing
 * the last two at the same moment still closes the conversation.
 */
export async function recordEntry(
  thread: Thread,
  entry: NewEntry,
  actor: ConversationActor,
  changes: ThreadChanges = {}
): Promise<string> {
  const { informationRequest, ...otherChanges } = changes;
  const removed = {
    ...(changes.status === ConversationStatus.ACTIVE ? { closedAt: '' as const } : {}),
    ...(informationRequest === null ? { informationRequest: '' as const } : {}),
  };
  const now = new Date();
  const sequence = thread.version + 1;
  const updated = await CorrespondenceThreads.updateAsync(
    { _id: thread._id, version: thread.version },
    {
      $set: {
        ...otherChanges,
        ...(informationRequest ? { informationRequest } : {}),
        version: sequence,
        lastActivityAt: now,
        ...updatedByActor(actor, now),
      },
      ...(Object.keys(removed).length ? { $unset: removed } : {}),
    }
  );
  if (!updated) throw changedByOthers();
  await CorrespondenceConversations.updateAsync(
    { _id: thread.conversationId },
    { $set: { lastActivityAt: now, ...updatedByActor(actor, now) } }
  );

  const _id = Random.id();
  await CorrespondenceEntries.insertAsync({
    _id,
    ...entry,
    conversationId: thread.conversationId,
    threadId: thread._id,
    sequence,
    actorType:
      actor.type === 'user' ? ConversationActorType.USER : ConversationActorType.SYSTEM,
    createdAt: now,
    ...(actor.type === 'user' ? { createdBy: actor.user._id } : {}),
  });
  return _id;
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

export async function recordMessage(
  thread: Thread,
  { fileIds, ...message }: ReturnType<typeof cleanMessage>,
  user: ActingUser
) {
  const entryId = await recordEntry(
    thread,
    { kind: ConversationEntryKind.MESSAGE, ...message },
    { type: 'user', user }
  );
  await attachFiles(
    fileIds,
    {
      inboxId: thread.inboxId,
      conversationId: thread.conversationId,
      threadId: thread._id,
      entryId,
    },
    user
  );
}

/** Adds a received or sent message to an active thread. */
export async function addMessage(threadId: string, input: MessageInput, user: ActingUser) {
  const message = cleanMessage(input);
  return runInTransaction(async () => {
    const thread = await getThread(threadId);
    requireActive(thread);
    await recordMessage(thread, message, user);
    return getThread(threadId);
  });
}

// ---------------------------------------------------------------------------
// Answers to questionnaires
// ---------------------------------------------------------------------------

export interface QuestionnaireAnswerInput {
  questionnaireId: string;
  text: string;
}

export const cleanAnswers = (answers: QuestionnaireAnswerInput[]) =>
  answers.flatMap(({ questionnaireId, text }) => {
    const cleaned = boundedText(text, 'An answer', MAX_CONVERSATION_MESSAGE_LENGTH);
    return cleaned ? [{ questionnaireId, text: cleaned }] : [];
  });

/** Keeps the latest answers on the conversation, for issue categories added later. */
export async function keepAnswers(conversationId: string, answers: QuestionnaireAnswerInput[]) {
  if (!answers.length) return;
  const { questionnaireAnswers } = await getConversation(conversationId);
  const answered = new Set(answers.map(answer => answer.questionnaireId));
  await CorrespondenceConversations.updateAsync(
    { _id: conversationId },
    {
      $set: {
        questionnaireAnswers: [
          ...questionnaireAnswers.filter(answer => !answered.has(answer.questionnaireId)),
          ...answers,
        ],
      },
    }
  );
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const cleanNote = (note?: string | null) =>
  boundedText(note, 'The note', MAX_CONVERSATION_NOTE_LENGTH);

/** Adds an internal note to an active thread. */
export async function addNote(threadId: string, text: string, user: ActingUser) {
  const note = cleanNote(text);
  if (!note) throw correspondenceError('BAD_USER_INPUT', 'Enter a note.');
  return runInTransaction(async () => {
    const thread = await getThread(threadId);
    requireActive(thread);
    await recordEntry(
      thread,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.NOTE_ADDED,
        note,
      },
      { type: 'user', user }
    );
    return getThread(threadId);
  });
}

export interface ThreadActionInput {
  threadId: string;
  note?: string | null;
  /** What the user saw, so that they don't act over a message they haven't read. */
  version: number;
}

/** Moves an active thread, with its whole timeline, to another inbox. */
export async function forwardThread(
  { threadId, inboxId, note, version }: ThreadActionInput & { inboxId: string },
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const thread = await getUnchangedThread(threadId, version);
    requireActive(thread);
    if (thread.inboxId === inboxId) {
      throw correspondenceError('BAD_USER_INPUT', 'It is already in that inbox.');
    }
    if (thread.informationRequest?.inboxId === inboxId) {
      throw correspondenceError(
        'BAD_USER_INPUT',
        'That inbox is waiting for information. Fill in the questionnaires or send it back instead.'
      );
    }
    const from = await getInbox(thread.inboxId);
    const to = await requireActiveInbox(inboxId);
    await recordEntry(
      thread,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.FORWARDED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
        details: {
          fromInboxId: thread.inboxId,
          fromInboxName: from.name,
          toInboxId: inboxId,
          toInboxName: to.name,
        },
      },
      { type: 'user', user },
      { inboxId }
    );
    return getThread(threadId);
  });
}

/**
 * Closes a thread, by hand (a user) or automatically (the system, which can
 * leave out the version). The conversation is closed with its last one.
 */
export async function closeThread(
  { threadId, note, version }: Omit<ThreadActionInput, 'version'> & { version?: number },
  actor: ConversationActor
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const thread =
      version === undefined
        ? await getThread(threadId)
        : await getUnchangedThread(threadId, version);
    if (!ALLOWED_STATUS_CHANGES[thread.status].includes(ConversationStatus.CLOSED)) {
      throw correspondenceError('CONFLICT', 'This message thread has already been closed.');
    }
    const closedAt = new Date();
    await recordEntry(
      thread,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.CLOSED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
      },
      actor,
      {
        status: ConversationStatus.CLOSED,
        closedAt,
        // Nobody is waiting for the answers any more.
        ...(thread.informationRequest ? { informationRequest: null } : {}),
      }
    );
    const { conversationId } = thread;
    const active = await CorrespondenceThreads.findOneAsync({
      conversationId,
      status: ConversationStatus.ACTIVE,
    });
    if (!active) {
      await CorrespondenceConversations.updateAsync(
        { _id: conversationId },
        { $set: { status: ConversationStatus.CLOSED, closedAt } }
      );
    }
    return getThread(threadId);
  });
}

/** Makes a closed thread active again, while its conversation is. */
export async function reopenThread(
  { threadId, note, version }: ThreadActionInput,
  user: ActingUser
) {
  const cleanedNote = cleanNote(note);
  return runInTransaction(async () => {
    const thread = await getUnchangedThread(threadId, version);
    if (!ALLOWED_STATUS_CHANGES[thread.status].includes(ConversationStatus.ACTIVE)) {
      throw correspondenceError('CONFLICT', 'This message thread is already active.');
    }
    await getActiveConversation(thread.conversationId);
    await recordEntry(
      thread,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.REOPENED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
      },
      { type: 'user', user },
      { status: ConversationStatus.ACTIVE }
    );
    return getThread(threadId);
  });
}

/**
 * Records that the person got in touch again about a thread, with what they
 * said if there is anything to add. A closed thread is reopened, so that it
 * returns to its inbox; the conversation must be active.
 */
export async function recordFollowUp(
  { threadId, text }: { threadId: string; text?: string | null },
  user: ActingUser
) {
  const message = text?.trim()
    ? cleanMessage({ direction: MessageDirection.RECEIVED, text })
    : null;
  return runInTransaction(async () => {
    const thread = await getThread(threadId);
    await getActiveConversation(thread.conversationId);
    const recordAction = async (
      actionType: ConversationActionTypeValue,
      changes?: Parameters<typeof recordEntry>[3]
    ) =>
      recordEntry(
        await getThread(threadId),
        { kind: ConversationEntryKind.ACTION, actionType },
        { type: 'user', user },
        changes
      );
    await recordAction(ConversationActionType.FOLLOWED_UP);
    if (thread.status === ConversationStatus.CLOSED) {
      await recordAction(ConversationActionType.REOPENED, { status: ConversationStatus.ACTIVE });
    }
    if (message) await recordMessage(await getThread(threadId), message, user);
    return getThread(threadId);
  });
}

/**
 * Corrects what a thread is about. Also allowed once it is closed, so past
 * conversations can be sorted.
 */
export async function changeThreadCategory(
  {
    threadId,
    issueCategoryId,
    version,
  }: { threadId: string; issueCategoryId: string; version: number },
  user: ActingUser
) {
  return runInTransaction(async () => {
    const thread = await getUnchangedThread(threadId, version);
    if (thread.issueCategoryId === issueCategoryId) return thread;
    const [from] = await resolveIssueCategories([thread.issueCategoryId], [thread.issueCategoryId]);
    const [to] = await resolveIssueCategories([issueCategoryId]);
    await requireNewCategories(thread.conversationId, [to]);
    await recordEntry(
      thread,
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
    return getThread(threadId);
  });
}

/** Refuses categories the conversation already has a thread for. */
export async function requireNewCategories(
  conversationId: string,
  categories: Array<{ _id: string; name: string }>
) {
  const existing = await CorrespondenceThreads.findOneAsync({
    conversationId,
    issueCategoryId: { $in: categories.map(category => category._id) },
  });
  if (!existing) return;
  const { name } = categories.find(category => category._id === existing.issueCategoryId)!;
  throw correspondenceError(
    'CONFLICT',
    existing.status === ConversationStatus.ACTIVE
      ? `This conversation already has ${name}.`
      : `This conversation already has ${name}, which is closed. Reopen it instead.`
  );
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/** The whole timeline, oldest first, with each entry's files and who it is by. */
export async function getTimeline(threadId: string) {
  const entries = await CorrespondenceEntries.find(
    { threadId },
    { sort: { sequence: 1 } }
  ).fetchAsync();
  const files = await CorrespondenceFiles.find(
    { threadId, status: CorrespondenceFileStatus.ATTACHED },
    { sort: { createdAt: 1, _id: 1 } }
  ).fetchAsync();

  const userIds = [...new Set(entries.flatMap(entry => (entry.createdBy ? [entry.createdBy] : [])))];
  const users = userIds.length
    ? await Users.find({ _id: { $in: userIds } }).fetchAsync()
    : [];
  const nameOf = await userNameResolver(users);
  const names = new Map(users.map(user => [user._id as string, nameOf(user) || user.username]));

  return entries.map(entry => ({
    ...entry,
    ...(entry.details ?? {}),
    createdByName: entry.createdBy ? names.get(entry.createdBy) : undefined,
    files: files.filter(file => file.entryId === entry._id),
  }));
}

/** The inboxes a thread can be forwarded to, or information requested from. */
export async function listForwardTargets(threadId: string) {
  const { inboxId, informationRequest } = await getThread(threadId);
  const excluded = [inboxId, ...(informationRequest ? [informationRequest.inboxId] : [])];
  return CorrespondenceInboxes.find(
    { isActive: true, _id: { $nin: excluded } },
    { sort: { name: 1 } }
  ).fetchAsync();
}
