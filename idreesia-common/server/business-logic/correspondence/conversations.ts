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
  type ConversationStatusValue,
  type MessageDirectionValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceConversations,
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceInboxes,
  CorrespondenceQuestionFlows,
  type CorrespondenceConversationDocument,
  type CorrespondenceEntryDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { userNameResolver } from 'meteor/idreesia-common/server/business-logic/hr-common/user-names';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';
import { toMobileSearchDigits } from 'meteor/idreesia-common/utilities/mobile-number';

import { getCustomer } from './customers';
import { attachFiles, cleanFileIds } from './files';
import { getInbox, requireActiveInbox } from './inboxes';
import {
  boundedText,
  correspondenceError,
  isDuplicateKey,
  parseDate,
  type ActingUser,
} from './internal';
import { resolveIssueCategories } from './issue-categories';
import { nextConversationNumber } from './numbering';

/*
 * Conversations and their timelines. A timeline is made of messages and of
 * the actions taken on the conversation, and is the full record of how it was
 * handled. So:
 * - every change goes through `recordEntry`, which saves the change and its
 *   entry together, in one transaction;
 * - nothing here changes or removes an entry.
 *
 * A customer can have several active conversations, but at most one about each
 * issue category, across all inboxes. So a conversation always has a category. A
 * unique index enforces it (see ensureCorrespondenceIndexes).
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Who does something: a user, or the system (automatic closing). */
export type ConversationActor =
  | { type: 'user'; user: ActingUser }
  | { type: 'system' };

/**
 * The status changes that are allowed. Reopening (closed → active) will be
 * added here once its rules are defined; the unique index already stops a
 * customer from ending up with two active ones about the same issue category.
 */
const ALLOWED_STATUS_CHANGES: Record<ConversationStatusValue, ConversationStatusValue[]> = {
  [ConversationStatus.ACTIVE]: [ConversationStatus.CLOSED],
  [ConversationStatus.CLOSED]: [],
};

/** Creates the indexes the rules above rely on. */
export async function createCorrespondenceIndexes() {
  const conversations = CorrespondenceConversations.rawCollection();
  await conversations.createIndex(
    // On a list, a unique index compares each item: two active
    // conversations of a customer can't share any issue category.
    { customerId: 1, issueCategoryIds: 1 },
    {
      name: 'one_active_conversation_per_customer_and_category',
      unique: true,
      partialFilterExpression: { status: ConversationStatus.ACTIVE },
    }
  );
  await conversations.createIndex({ conversationNumber: 1 }, { unique: true });
  await conversations.createIndex({ inboxId: 1, status: 1, lastActivityAt: -1 });
  await conversations.createIndex({ customerId: 1, issueCategoryIds: 1, startedAt: -1 });
  await conversations.createIndex({ issueCategoryIds: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex({ mobileNumber: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex({ landlineDigits: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex(
    { cnicNumber: 1 },
    { unique: true, partialFilterExpression: { cnicNumber: { $type: 'string' } } }
  );
  // One active flow and one draft for each issue category.
  await CorrespondenceQuestionFlows.rawCollection().createIndex(
    { issueCategoryId: 1, status: 1 },
    { unique: true }
  );
  await CorrespondenceEntries.rawCollection().createIndex(
    { conversationId: 1, sequence: 1 },
    { unique: true }
  );
  const files = CorrespondenceFiles.rawCollection();
  await files.createIndex({ conversationId: 1 });
  await files.createIndex({ createdBy: 1, status: 1 });
}

let indexesReady: Promise<void> | null = null;

/** The same, once per process. */
export const ensureCorrespondenceIndexes = (): Promise<void> => {
  if (!indexesReady) {
    indexesReady = createCorrespondenceIndexes().catch(error => {
      indexesReady = null;
      throw error;
    });
  }
  return indexesReady;
};

export async function getConversation(
  _id: string
): Promise<CorrespondenceConversationDocument & { _id: string }> {
  const conversation = await CorrespondenceConversations.findOneAsync({ _id: { $eq: _id } });
  if (!conversation) throw correspondenceError('NOT_FOUND', 'That conversation was not found.');
  return conversation as CorrespondenceConversationDocument & { _id: string };
}

/**
 * The conversation, refused if it changed since the caller last saw it. For
 * the actions decided on what the conversation looked like.
 */
async function getUnchangedConversation(_id: string, version: number) {
  const conversation = await getConversation(_id);
  if (conversation.version !== version) throw changedByOthers();
  return conversation;
}

const changedByOthers = () =>
  correspondenceError(
    'CONFLICT',
    'This conversation was changed by someone else. Check the latest messages and try again.'
  );

const requireActive = (conversation: CorrespondenceConversationDocument) => {
  if (conversation.status !== ConversationStatus.ACTIVE) {
    throw correspondenceError('CONFLICT', 'This conversation has been closed.');
  }
};

type NewEntry = Partial<
  Pick<
    CorrespondenceEntryDocument,
    'direction' | 'text' | 'messageDate' | 'actionType' | 'note' | 'details'
  >
> &
  Pick<CorrespondenceEntryDocument, 'kind'>;

/**
 * Applies changes to a conversation and adds the timeline entry for them.
 * The only way a conversation changes. Runs in the caller's transaction and
 * returns the id of the entry.
 */
async function recordEntry(
  conversation: CorrespondenceConversationDocument & { _id: string },
  entry: NewEntry,
  actor: ConversationActor,
  changes: Partial<
    Pick<
      CorrespondenceConversationDocument,
      'inboxId' | 'issueCategoryIds' | 'status' | 'closedAt'
    >
  > = {}
): Promise<string> {
  const now = new Date();
  const sequence = conversation.version + 1;
  const updated = await CorrespondenceConversations.updateAsync(
    { _id: conversation._id, version: conversation.version },
    {
      $set: {
        ...changes,
        version: sequence,
        lastActivityAt: now,
        updatedAt: now,
        ...(actor.type === 'user' ? { updatedBy: actor.user._id } : {}),
      },
    }
  );
  if (!updated) throw changedByOthers();

  const _id = Random.id();
  await CorrespondenceEntries.insertAsync({
    _id,
    ...entry,
    conversationId: conversation._id,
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

function cleanMessage(input: MessageInput) {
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

async function recordMessage(
  conversation: CorrespondenceConversationDocument & { _id: string },
  { fileIds, ...message }: ReturnType<typeof cleanMessage>,
  user: ActingUser
) {
  const entryId = await recordEntry(
    conversation,
    { kind: ConversationEntryKind.MESSAGE, ...message },
    { type: 'user', user }
  );
  await attachFiles(
    fileIds,
    { inboxId: conversation.inboxId, conversationId: conversation._id, entryId },
    user
  );
}

/**
 * Refuses categories the customer already has another active conversation
 * about, saying which one.
 */
async function requireNoOtherActive(
  customerId: string,
  categories: Array<{ _id: string; name: string }>,
  exceptId?: string
) {
  const active = await CorrespondenceConversations.findOneAsync({
    customerId,
    status: ConversationStatus.ACTIVE,
    issueCategoryIds: { $in: categories.map(category => category._id) },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (!active) return;
  const [customer, inbox] = await Promise.all([
    getCustomer(customerId),
    getInbox(active.inboxId),
  ]);
  const shared = categories.find(category => active.issueCategoryIds.includes(category._id));
  throw correspondenceError(
    'CONFLICT',
    `${customer.name} already has an active conversation about ${shared?.name} (${active.conversationNumber}) in ${inbox.name}.`
  );
}

/** When the index refused what someone else did at the same moment. */
const activeAtSameMoment = () =>
  correspondenceError(
    'CONFLICT',
    'This person already has an active conversation about this issue category. Reload the page to see it.'
  );

export interface StartConversationInput {
  inboxId: string;
  customerId: string;
  /** What it is about. More can be added later. */
  issueCategoryId: string;
  /**
   * What the person said. When the category has questions, the page puts the
   * questions and answers together as its text, and nothing here refers to them.
   */
  message: MessageInput;
}

/** Starts a conversation with a customer, with its first message. */
export async function startConversation(input: StartConversationInput, user: ActingUser) {
  const message = cleanMessage(input.message);
  await ensureCorrespondenceIndexes();

  try {
    return await runInTransaction(async () => {
      const inbox = await requireActiveInbox(input.inboxId);
      const customer = await getCustomer(input.customerId);
      const categories = await resolveIssueCategories([input.issueCategoryId]);
      await requireNoOtherActive(customer._id, categories);

      const now = new Date();
      const _id = await CorrespondenceConversations.insertAsync({
        conversationNumber: await nextConversationNumber(now),
        customerId: customer._id as string,
        inboxId: input.inboxId,
        issueCategoryIds: categories.map(category => category._id),
        status: ConversationStatus.ACTIVE,
        startedAt: now,
        lastActivityAt: now,
        version: 0,
        createdAt: now,
        createdBy: user._id,
        updatedAt: now,
        updatedBy: user._id,
      });
      await recordEntry(
        await getConversation(_id),
        {
          kind: ConversationEntryKind.ACTION,
          actionType: ConversationActionType.STARTED,
          details: {
            inboxId: input.inboxId,
            inboxName: inbox.name,
            categoriesAdded: categories,
          },
        },
        { type: 'user', user }
      );
      await recordMessage(await getConversation(_id), message, user);
      return getConversation(_id);
    });
  } catch (error) {
    throw isDuplicateKey(error) ? activeAtSameMoment() : error;
  }
}

/** Adds a received or sent message to an active conversation. */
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

/** Adds an internal note to an active conversation. */
export async function addNote(conversationId: string, text: string, user: ActingUser) {
  const note = boundedText(text, 'The note', MAX_CONVERSATION_NOTE_LENGTH);
  if (!note) throw correspondenceError('BAD_USER_INPUT', 'Enter a note.');
  return runInTransaction(async () => {
    const conversation = await getConversation(conversationId);
    requireActive(conversation);
    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.NOTE_ADDED,
        note,
      },
      { type: 'user', user }
    );
    return getConversation(conversationId);
  });
}

/** Moves an active conversation, with its whole timeline, to another inbox. */
export async function forwardConversation(
  {
    conversationId,
    inboxId,
    note,
    version,
  }: { conversationId: string; inboxId: string; note?: string | null; version: number },
  user: ActingUser
) {
  const cleanedNote = boundedText(note, 'The note', MAX_CONVERSATION_NOTE_LENGTH);
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    requireActive(conversation);
    if (conversation.inboxId === inboxId) {
      throw correspondenceError('BAD_USER_INPUT', 'The conversation is already in that inbox.');
    }
    const from = await getInbox(conversation.inboxId);
    const to = await requireActiveInbox(inboxId);
    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.FORWARDED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
        details: {
          fromInboxId: conversation.inboxId,
          fromInboxName: from.name,
          toInboxId: inboxId,
          toInboxName: to.name,
        },
      },
      { type: 'user', user },
      { inboxId }
    );
    return getConversation(conversationId);
  });
}

/**
 * Closes a conversation, by hand (a user) or automatically (the system). Pass
 * the version the user saw, so that a conversation isn't closed over a
 * message they haven't read.
 */
export async function closeConversation(
  { conversationId, note, version }: {
    conversationId: string;
    note?: string | null;
    version?: number;
  },
  actor: ConversationActor
) {
  const cleanedNote = boundedText(note, 'The note', MAX_CONVERSATION_NOTE_LENGTH);
  return runInTransaction(async () => {
    const conversation =
      version === undefined
        ? await getConversation(conversationId)
        : await getUnchangedConversation(conversationId, version);
    if (!ALLOWED_STATUS_CHANGES[conversation.status].includes(ConversationStatus.CLOSED)) {
      throw correspondenceError('CONFLICT', 'This conversation has already been closed.');
    }
    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.CLOSED,
        ...(cleanedNote ? { note: cleanedNote } : {}),
      },
      actor,
      { status: ConversationStatus.CLOSED, closedAt: new Date() }
    );
    return getConversation(conversationId);
  });
}

/**
 * Sets a conversation's issue categories. Also allowed once it is closed, so
 * past conversations can be sorted. There must be at least one.
 */
export async function setIssueCategories(
  {
    conversationId,
    issueCategoryIds,
    version,
  }: { conversationId: string; issueCategoryIds: string[]; version: number },
  user: ActingUser
) {
  if (!issueCategoryIds.length) {
    throw correspondenceError('BAD_USER_INPUT', 'A conversation needs an issue category.');
  }
  return runInTransaction(async () => {
    const conversation = await getUnchangedConversation(conversationId, version);
    const before = conversation.issueCategoryIds;
    const next = await resolveIssueCategories(issueCategoryIds, before);
    const previous = await resolveIssueCategories(before, before);
    const added = next.filter(category => !before.includes(category._id));
    const removed = previous.filter(
      category => !next.some(item => item._id === category._id)
    );
    if (!added.length && !removed.length) return conversation;
    if (added.length && conversation.status === ConversationStatus.ACTIVE) {
      await requireNoOtherActive(conversation.customerId, added, conversationId);
    }

    await recordEntry(
      conversation,
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.CATEGORIES_CHANGED,
        details: { categoriesAdded: added, categoriesRemoved: removed },
      },
      { type: 'user', user },
      { issueCategoryIds: next.map(category => category._id) }
    );
    return getConversation(conversationId);
  }).catch(error => {
    throw isDuplicateKey(error) ? activeAtSameMoment() : error;
  });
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

export interface ConversationFilter {
  inboxId: string;
  searchText?: string | null;
  status?: string | null;
  issueCategoryId?: string | null;
  /** Last activity on or after / before. */
  activeFrom?: string | null;
  activeTo?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

const toInt = (value: string | null | undefined, fallback: number) => {
  const number = parseInt(value ?? '', 10);
  return Number.isNaN(number) ? fallback : number;
};

/**
 * An inbox's conversations, latest activity first. The search text matches
 * the conversation number, the customer's name, mobile or landline number, and the
 * text of the messages.
 */
export async function searchConversations(filter: ConversationFilter) {
  const pageIndex = Math.max(toInt(filter.pageIndex, 0), 0);
  const pageSize = Math.min(Math.max(toInt(filter.pageSize, 20), 1), 100);
  const activeFrom = parseDate(filter.activeFrom);
  const activeTo = parseDate(filter.activeTo);

  const selector: Record<string, unknown> = {
    inboxId: filter.inboxId,
    ...(filter.status ? { status: filter.status } : {}),
    ...(filter.issueCategoryId ? { issueCategoryIds: filter.issueCategoryId } : {}),
    ...(activeFrom || activeTo
      ? {
          lastActivityAt: {
            ...(activeFrom ? { $gte: activeFrom } : {}),
            ...(activeTo ? { $lte: activeTo } : {}),
          },
        }
      : {}),
  };

  const text = filter.searchText?.trim();
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    const digits = toMobileSearchDigits(text);
    // Only the customers and messages of the conversations being searched.
    const candidates = await CorrespondenceConversations.find(selector, {
      fields: { customerId: 1 },
    }).fetchAsync();
    const customers = await CorrespondenceCustomers.find(
      {
        _id: { $in: [...new Set(candidates.map(item => item.customerId))] },
        $or: [
          { name: pattern },
          ...(digits
            ? [{ mobileNumber: { $regex: digits } }, { landlineDigits: { $regex: digits } }]
            : []),
        ],
      },
      { fields: { _id: 1 } }
    ).fetchAsync();
    const conversationIds = await CorrespondenceEntries.rawCollection().distinct(
      'conversationId',
      {
        conversationId: { $in: candidates.map(item => item._id as string) },
        kind: ConversationEntryKind.MESSAGE,
        text: pattern,
      }
    );
    selector.$or = [
      { conversationNumber: pattern },
      { customerId: { $in: customers.map(customer => customer._id as string) } },
      { _id: { $in: conversationIds } },
    ];
  }

  const [data, totalResults] = await Promise.all([
    CorrespondenceConversations.find(selector, {
      sort: { lastActivityAt: -1, _id: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    CorrespondenceConversations.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** The inboxes a conversation can be forwarded to. */
export async function listForwardTargets(conversationId: string) {
  const { inboxId } = await getConversation(conversationId);
  return CorrespondenceInboxes.find(
    { isActive: true, _id: { $ne: inboxId } },
    { sort: { name: 1 } }
  ).fetchAsync();
}
