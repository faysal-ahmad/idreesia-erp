import { MAX_CALL_CATEGORIES } from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import { cleanAnswers, keepAnswers, type QuestionnaireAnswerInput } from './answers';
import { getCustomer } from './customers';
import { ensureCorrespondenceIndexes } from './indexes';
import { correspondenceError, isDuplicateKey, type ActingUser } from './internal';
import { resolveIssueCategories } from './issue-categories';
import {
  applyCallerFollowUp,
  cleanCallText,
  getConversation,
  type Conversation,
} from './conversations';
import { startConversation } from './start-conversation';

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
        existing.flatMap(({ issueCategoryId }) => issueCategoryId ?? [])
      );
      const logged: Conversation[] = [];
      for (const { issueCategoryId, message } of messages) {
        const conversation = existing.find(item => item.issueCategoryId === issueCategoryId);
        let conversationId = conversation?._id;
        if (conversation) {
          await applyCallerFollowUp(conversation, message, user);
        } else {
          const category = categories.find(item => item._id === issueCategoryId)!;
          if (!message) {
            throw correspondenceError(
              'BAD_USER_INPUT',
              `Enter what was said about ${category.name}.`
            );
          }
          conversationId = await startConversation({ customerId, category, message }, user);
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
