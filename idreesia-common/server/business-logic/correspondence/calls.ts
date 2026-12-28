import {
  MAX_CALL_CATEGORIES,
  ConversationActionType,
  ConversationEntryKind,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import { cleanAnswers, keepAnswers, type QuestionnaireAnswerInput } from './answers';
import { getCustomer } from './customers';
import { ensureCorrespondenceIndexes } from './indexes';
import { correspondenceError, isDuplicateKey, type ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';
import { nextConversationNumber } from './numbering';
import {
  applyCallerFollowUp,
  cleanCallText,
  getConversation,
  recordEntry,
  recordMessage,
  type Conversation,
} from './conversations';

/*
 * Logging that a person called. Each issue category they called about has its
 * own conversation, which is started if there is none, and otherwise continued.
 *
 * Who may do what is checked by the callers (@checkPermissions).
 */

export interface CallInput {
  customerId: string;
  /** What was said about each issue category. Needed for a new conversation. */
  conversations: Array<{ issueCategoryId: string; text?: string | null }>;
  /** New answers to questionnaires, kept to reuse later. */
  questionnaireAnswers?: QuestionnaireAnswerInput[] | null;
}

async function startConversation(
  customerId: string,
  category: { _id: string; name: string },
  message: ReturnType<typeof cleanCallText>,
  user: ActingUser
): Promise<string> {
  if (!message) {
    throw correspondenceError('BAD_USER_INPUT', `Enter what was said about ${category.name}.`);
  }
  const now = new Date();
  const conversationId = await CorrespondenceConversations.insertAsync({
    conversationNumber: await nextConversationNumber(now),
    customerId,
    issueCategoryId: category._id,
    state: ConversationState.PENDING_RESPONSE,
    stateSince: now,
    startedAt: now,
    lastActivityAt: now,
    version: 0,
    createdAt: now,
    createdBy: user._id,
    updatedAt: now,
    updatedBy: user._id,
  });
  await recordEntry(
    await getConversation(conversationId),
    {
      kind: ConversationEntryKind.ACTION,
      actionType: ConversationActionType.STARTED,
      details: {
        categoryId: category._id,
        categoryName: category.name,
        toState: ConversationState.PENDING_RESPONSE,
      },
    },
    { type: 'user', user }
  );
  await recordMessage(await getConversation(conversationId), message, user);
  return conversationId;
}

/** Logs a call on the conversation of each issue category, all of them or none. */
export async function logCall(
  { customerId, conversations, questionnaireAnswers }: CallInput,
  user: ActingUser
): Promise<Conversation[]> {
  const ids = conversations.map(conversation => conversation.issueCategoryId);
  if (!ids.length) {
    throw correspondenceError('BAD_USER_INPUT', 'Pick what the call is about.');
  }
  if (ids.length > MAX_CALL_CATEGORIES) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `A call can be about at most ${MAX_CALL_CATEGORIES} issue categories.`
    );
  }
  if (new Set(ids).size !== ids.length) {
    throw correspondenceError('BAD_USER_INPUT', 'An issue category was given twice.');
  }
  const messages = conversations.map(({ issueCategoryId, text }) => ({
    issueCategoryId,
    message: cleanCallText(text),
  }));
  const answers = cleanAnswers(questionnaireAnswers ?? []);
  await ensureCorrespondenceIndexes();
  try {
    return await runInTransaction(async () => {
      await getCustomer(customerId);
      const existing = (await CorrespondenceConversations.find({
        customerId,
        issueCategoryId: { $in: ids },
      }).fetchAsync()) as Conversation[];
      const categories = await resolveIssueCategories(
        ids,
        existing.map(conversation => conversation.issueCategoryId)
      );
      const logged: Conversation[] = [];
      for (const { issueCategoryId, message } of messages) {
        const conversation = existing.find(item => item.issueCategoryId === issueCategoryId);
        let conversationId = conversation?._id;
        if (conversation) {
          await applyCallerFollowUp(conversation, message, user);
        } else {
          const category = categories.find(item => item._id === issueCategoryId)!;
          conversationId = await startConversation(customerId, category, message, user);
        }
        logged.push(await getConversation(conversationId as string));
      }
      await keepAnswers(customerId, answers);
      return logged;
    });
  } catch (error) {
    // Someone else started one of the conversations at the same moment.
    if (isDuplicateKey(error)) {
      throw correspondenceError(
        'CONFLICT',
        'Someone else has just logged a call from this person. Check it and try again.'
      );
    }
    throw error;
  }
}
