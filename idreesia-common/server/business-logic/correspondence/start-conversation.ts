import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationState,
  MAX_CONVERSATION_CATEGORIES,
} from 'meteor/idreesia-common/constants/correspondence';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  getConversation,
  isEmptyMessage,
  recordEntry,
  recordMessage,
  type Message,
} from './conversations';
import { recordFilledQuestionnaires, type ResolvedQuestionnaire } from './filled-questionnaires';
import { correspondenceError, type ActingUser } from './internal';
import { nextConversationNumber } from './numbering';

export interface NewConversation {
  personWithIssueId: string;
  personReportingId: string;
  /** Only one started from a letter can be without. */
  categories: Array<{ _id: string; name: string }>;
  /** See ConversationSource. Left out for a call. */
  source?: string;
  questionnaires?: ResolvedQuestionnaire[];
  /** Cleaned. Left out if it has no text. */
  message: Message;
}

/**
 * Starts a conversation, waiting for a response, with a message for each questionnaire
 * and then the text. Runs in the caller's transaction and returns the conversation's id.
 */
export async function startConversation(
  {
    personWithIssueId,
    personReportingId,
    categories,
    source,
    questionnaires = [],
    message,
  }: NewConversation,
  user: ActingUser
): Promise<string> {
  if (categories.length > MAX_CONVERSATION_CATEGORIES) {
    throw correspondenceError(
      'BAD_USER_INPUT',
      `A conversation can have at most ${MAX_CONVERSATION_CATEGORIES} issue categories.`
    );
  }
  const now = new Date();
  const conversationId = await CorrespondenceConversations.insertAsync({
    conversationNumber: await nextConversationNumber(now),
    personWithIssueId,
    personReportingId,
    issueCategoryIds: categories.map(category => category._id),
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
        categoryIds: categories.map(category => category._id),
        categoryNames: categories.map(category => category.name),
        ...(source ? { source } : {}),
        toState: ConversationState.PENDING_RESPONSE,
      },
    },
    { type: 'user', user }
  );
  await recordFilledQuestionnaires(conversationId, questionnaires, user);
  if (!isEmptyMessage(message)) {
    await recordMessage(
      await getConversation(conversationId),
      message,
      user,
      source ? { source } : undefined
    );
  }
  return conversationId;
}
