import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationStatus,
  MAX_CONVERSATION_THREADS,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceConversations,
  CorrespondenceCustomers,
  CorrespondenceEntries,
  CorrespondenceFiles,
  CorrespondenceThreads,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';
import { toMobileSearchDigits } from 'meteor/idreesia-common/utilities/mobile-number';

import { getCustomer } from './customers';
import { requireActiveInbox } from './inboxes';
import {
  correspondenceError,
  isDuplicateKey,
  parseDate,
  type ActingUser,
} from './internal';
import { resolveIssueCategories } from './issue-categories';
import { nextConversationNumber } from './numbering';
import {
  cleanAnswers,
  cleanMessage,
  getActiveConversation,
  getConversation,
  getThread,
  keepAnswers,
  listThreads,
  recordEntry,
  recordMessage,
  requireNewCategories,
  type Conversation,
  type MessageInput,
  type QuestionnaireAnswerInput,
} from './threads';

/*
 * Conversations with customers. A conversation is a container for threads, one
 * for each issue category, which hold the messages and are handled on their
 * own (see threads.ts).
 *
 * A customer has one active conversation at a time, across all inboxes.
 * Anything new is added to it as another thread. A unique index enforces it
 * (see createCorrespondenceIndexes).
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

/** Creates the indexes the rules above rely on. */
export async function createCorrespondenceIndexes() {
  const conversations = CorrespondenceConversations.rawCollection();
  await conversations.createIndex(
    { customerId: 1 },
    {
      name: 'one_active_conversation_per_customer',
      unique: true,
      partialFilterExpression: { status: ConversationStatus.ACTIVE },
    }
  );
  await conversations.createIndex({ conversationNumber: 1 }, { unique: true });
  await conversations.createIndex({ customerId: 1, startedAt: -1 });
  await conversations.createIndex({ lastActivityAt: -1 });
  await conversations.createIndex({ startedAt: -1 });
  const threads = CorrespondenceThreads.rawCollection();
  await threads.createIndex({ conversationId: 1, issueCategoryId: 1 }, { unique: true });
  await threads.createIndex({ inboxId: 1, status: 1, issueCategoryId: 1 });
  await threads.createIndex({ issueCategoryId: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex({ mobileNumber: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex({ landlineDigits: 1 });
  await CorrespondenceCustomers.rawCollection().createIndex(
    { cnicNumber: 1 },
    { unique: true, partialFilterExpression: { cnicNumber: { $type: 'string' } } }
  );
  const entries = CorrespondenceEntries.rawCollection();
  await entries.createIndex({ threadId: 1, sequence: 1 }, { unique: true });
  await entries.createIndex({ conversationId: 1 });
  const files = CorrespondenceFiles.rawCollection();
  await files.createIndex({ threadId: 1 });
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

// ---------------------------------------------------------------------------
// Starting, and adding issue categories
// ---------------------------------------------------------------------------

export interface NewThreadsInput {
  /** One for each issue category. */
  threads: Array<{
    issueCategoryId: string;
    /** The inbox it is sent to. */
    inboxId: string;
    /**
     * What the person said. When the category has questions, the page puts the
     * questions and answers together as its text.
     */
    message: MessageInput;
  }>;
  /**
   * The answers to each questionnaire that was asked, as text. They are kept
   * for issue categories added later that ask the same one.
   */
  questionnaireAnswers?: QuestionnaireAnswerInput[] | null;
}

function cleanNewThreads({ threads, questionnaireAnswers }: NewThreadsInput) {
  if (!threads.length) {
    throw correspondenceError('BAD_USER_INPUT', 'A conversation needs an issue category.');
  }
  if (new Set(threads.map(thread => thread.issueCategoryId)).size !== threads.length) {
    throw correspondenceError('BAD_USER_INPUT', 'An issue category was given twice.');
  }
  return {
    threads: threads.map(({ issueCategoryId, inboxId, message }) => ({
      issueCategoryId,
      inboxId,
      message: cleanMessage(message),
    })),
    answers: cleanAnswers(questionnaireAnswers ?? []),
  };
}

/** Adds the threads to a conversation, each with its first message. */
async function createThreads(
  conversation: Conversation,
  { threads, answers }: ReturnType<typeof cleanNewThreads>,
  user: ActingUser
) {
  const categories = await resolveIssueCategories(threads.map(thread => thread.issueCategoryId));
  await requireNewCategories(conversation._id, categories);
  const existingCount = (await listThreads(conversation._id)).length;
  if (existingCount + threads.length > MAX_CONVERSATION_THREADS) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `A conversation can have at most ${MAX_CONVERSATION_THREADS} issue categories.`
    );
  }

  for (const [index, { issueCategoryId, inboxId, message }] of threads.entries()) {
    const inbox = await requireActiveInbox(inboxId);
    const now = new Date();
    const threadId = await CorrespondenceThreads.insertAsync({
      conversationId: conversation._id,
      issueCategoryId,
      inboxId,
      status: ConversationStatus.ACTIVE,
      position: existingCount + index,
      startedAt: now,
      lastActivityAt: now,
      version: 0,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await recordEntry(
      await getThread(threadId),
      {
        kind: ConversationEntryKind.ACTION,
        actionType: ConversationActionType.STARTED,
        details: {
          inboxId,
          inboxName: inbox.name,
          categoryId: issueCategoryId,
          categoryName: categories.find(category => category._id === issueCategoryId)?.name,
        },
      },
      { type: 'user', user }
    );
    await recordMessage(await getThread(threadId), message, user);
  }

  await keepAnswers(conversation._id, answers);
}

/** Refused while the customer has an active conversation, saying which one. */
async function requireNoActive(customer: { _id?: string; name: string }) {
  const active = await CorrespondenceConversations.findOneAsync({
    customerId: customer._id,
    status: ConversationStatus.ACTIVE,
  });
  if (active) {
    throw correspondenceError(
      'CONFLICT',
      `${customer.name} already has an active conversation (${active.conversationNumber}). Add the issue category to it instead.`
    );
  }
}

/** Starts a conversation with a customer, about one or more issue categories. */
export async function startConversation(
  { customerId, ...input }: NewThreadsInput & { customerId: string },
  user: ActingUser
): Promise<Conversation> {
  const cleaned = cleanNewThreads(input);
  await ensureCorrespondenceIndexes();

  try {
    return await runInTransaction(async () => {
      const customer = await getCustomer(customerId);
      await requireNoActive(customer);
      const now = new Date();
      const _id = await CorrespondenceConversations.insertAsync({
        conversationNumber: await nextConversationNumber(now),
        customerId: customer._id as string,
        status: ConversationStatus.ACTIVE,
        startedAt: now,
        lastActivityAt: now,
        questionnaireAnswers: [],
        createdAt: now,
        createdBy: user._id,
        updatedAt: now,
        updatedBy: user._id,
      });
      await createThreads(await getConversation(_id), cleaned, user);
      return getConversation(_id);
    });
  } catch (error) {
    // Someone else started one at the same moment.
    if (isDuplicateKey(error)) {
      throw correspondenceError(
        'CONFLICT',
        'This person already has an active conversation. Reload the page to see it.'
      );
    }
    throw error;
  }
}

/** Adds issue categories to an active conversation, each with its own thread. */
export async function addThreads(
  { conversationId, ...input }: NewThreadsInput & { conversationId: string },
  user: ActingUser
): Promise<Conversation> {
  const cleaned = cleanNewThreads(input);
  return runInTransaction(async () => {
    await createThreads(await getActiveConversation(conversationId), cleaned, user);
    return getConversation(conversationId);
  });
}

// ---------------------------------------------------------------------------
// Reading
// ---------------------------------------------------------------------------

/**
 * All of a customer's conversations, newest first, optionally only those with
 * an issue category, whichever inboxes handled them.
 */
export async function listCustomerConversations(
  customerId: string,
  { issueCategoryId }: { issueCategoryId?: string | null } = {}
) {
  const conversations = (await CorrespondenceConversations.find(
    { customerId },
    { sort: { startedAt: -1, _id: 1 } }
  ).fetchAsync()) as Conversation[];
  if (!issueCategoryId) return conversations;
  const threads = await CorrespondenceThreads.find({
    conversationId: { $in: conversations.map(conversation => conversation._id) },
    issueCategoryId,
  }).fetchAsync();
  const ids = new Set(threads.map(thread => thread.conversationId));
  return conversations.filter(conversation => ids.has(conversation._id));
}

interface PageFilter {
  searchText?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

export interface ConversationFilter extends PageFilter {
  inboxId: string;
  issueCategoryId?: string | null;
  /** Last activity on or after / before. */
  activeFrom?: string | null;
  activeTo?: string | null;
}

export interface AllConversationsFilter extends PageFilter {
  status?: string | null;
  /** The inbox a thread is in, or was in when it was closed. */
  inboxId?: string | null;
  issueCategoryId?: string | null;
  startedFrom?: string | null;
  startedTo?: string | null;
  closedFrom?: string | null;
  closedTo?: string | null;
}

const toInt = (value: string | null | undefined, fallback: number) => {
  const number = parseInt(value ?? '', 10);
  return Number.isNaN(number) ? fallback : number;
};

/** The condition for a date on or after / before; nothing when neither is given. */
const dateRange = (field: string, from?: string | null, to?: string | null) => {
  const $gte = parseDate(from);
  const $lte = parseDate(to);
  if (!$gte && !$lte) return {};
  return { [field]: { ...($gte ? { $gte } : {}), ...($lte ? { $lte } : {}) } };
};

/** Part of a CNIC, with or without its dashes; null for anything else. */
const cnicPattern = (text: string) => {
  const digits = text.replace(/[\s-]/g, '');
  return /^\d{4,13}$/.test(digits) ? { $regex: digits.split('').join('-?') } : null;
};

const threadConversationIds = (selector: object): Promise<string[]> =>
  CorrespondenceThreads.rawCollection().distinct('conversationId', selector);

/**
 * A page of the conversations selected. The search text matches the
 * conversation number, the customer's name, mobile number, landline number or
 * CNIC, and the text of the messages.
 */
async function findPage(
  conditions: Record<string, unknown>,
  filter: PageFilter,
  sort: Record<string, 1 | -1>
) {
  const pageIndex = Math.max(toInt(filter.pageIndex, 0), 0);
  const pageSize = Math.min(Math.max(toInt(filter.pageSize, 20), 1), 100);

  let selector = conditions;
  const text = filter.searchText?.trim();
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    const digits = toMobileSearchDigits(text);
    const cnicNumber = cnicPattern(text);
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
          ...(cnicNumber ? [{ cnicNumber }] : []),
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
    selector = {
      ...selector,
      $or: [
        { conversationNumber: pattern },
        { customerId: { $in: customers.map(customer => customer._id as string) } },
        { _id: { $in: conversationIds } },
      ],
    };
  }

  const [data, totalResults] = await Promise.all([
    CorrespondenceConversations.find(selector, {
      sort: { ...sort, _id: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    CorrespondenceConversations.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/**
 * The conversations with an active thread in an inbox, latest activity first.
 * The issue category is of such a thread.
 */
export async function searchConversations(filter: ConversationFilter) {
  const { inboxId, issueCategoryId } = filter;
  const ids = await threadConversationIds({
    inboxId,
    status: ConversationStatus.ACTIVE,
    ...(issueCategoryId ? { issueCategoryId } : {}),
  });
  return findPage(
    {
      _id: { $in: ids },
      ...dateRange('lastActivityAt', filter.activeFrom, filter.activeTo),
    },
    filter,
    { lastActivityAt: -1 }
  );
}

/** The conversations of every inbox, active and closed, last started first. */
export async function searchAllConversations(filter: AllConversationsFilter) {
  const { inboxId, issueCategoryId } = filter;
  // Together they mean an issue category that this inbox has.
  const ofThread = {
    ...(inboxId ? { inboxId } : {}),
    ...(issueCategoryId ? { issueCategoryId } : {}),
  };
  return findPage(
    {
      ...(inboxId || issueCategoryId
        ? { _id: { $in: await threadConversationIds(ofThread) } }
        : {}),
      ...(filter.status ? { status: filter.status } : {}),
      ...dateRange('startedAt', filter.startedFrom, filter.startedTo),
      ...dateRange('closedAt', filter.closedFrom, filter.closedTo),
    },
    filter,
    { startedAt: -1 }
  );
}
