import {
  ConversationActionType,
  ConversationEntryKind,
  ConversationState,
} from 'meteor/idreesia-common/constants/correspondence';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

import { getConversation, recordEntry, recordMessage, type cleanMessage } from './conversations';
import type { ActingUser } from './internal';
import { nextConversationNumber } from './numbering';

export interface NewConversation {
  customerId: string;
  /** Left out for one started from something else, given as the source. */
  category?: { _id: string; name: string };
  /** See ConversationSource. */
  source?: string;
  message: ReturnType<typeof cleanMessage>;
}

/**
 * Starts a conversation with its first message, waiting for a response. Runs in the
 * caller's transaction and returns the conversation's id.
 */
export async function startConversation(
  { customerId, category, source, message }: NewConversation,
  user: ActingUser
): Promise<string> {
  const now = new Date();
  const conversationId = await CorrespondenceConversations.insertAsync({
    conversationNumber: await nextConversationNumber(now),
    customerId,
    ...(category ? { issueCategoryId: category._id } : {}),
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
        ...(category ? { categoryId: category._id, categoryName: category.name } : {}),
        ...(source ? { source } : {}),
        toState: ConversationState.PENDING_RESPONSE,
      },
    },
    { type: 'user', user }
  );
  await recordMessage(await getConversation(conversationId), message, user);
  return conversationId;
}
