import { Random } from 'meteor/random';

import {
  AiConversations,
  type AiConversationDocument,
  type AiConversationMessage,
} from 'meteor/idreesia-common/server/collections/hr';

import { aiError } from './errors';

/**
 * AI assistant conversations. Each belongs to the user who started it, and
 * only that user can read, continue or delete it.
 */

interface UserRef {
  _id: string;
}

const TITLE_LENGTH = 80;

export async function requireOwnConversation(conversationId: string, user: UserRef) {
  const conversation = await AiConversations.findOneAsync({ _id: conversationId, userId: user._id });
  if (!conversation) throw aiError('Conversation not found.', 'NOT_FOUND');
  return conversation;
}

export async function createConversation(firstMessage: string, user: UserRef) {
  const now = new Date();
  const title = firstMessage.replace(/\s+/g, ' ').trim().slice(0, TITLE_LENGTH) || 'New conversation';
  const conversation: AiConversationDocument = {
    _id: Random.id(),
    userId: user._id,
    title,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  await AiConversations.insertAsync(conversation);
  return conversation;
}

export async function appendConversationMessages(conversationId: string, messages: AiConversationMessage[]) {
  await AiConversations.updateAsync(conversationId, {
    $push: { messages: { $each: messages } },
    $set: { updatedAt: new Date() },
  });
}

/** The user's conversations, newest first, without their messages. */
export async function listOwnConversations(user: UserRef) {
  return AiConversations.find(
    { userId: user._id },
    { sort: { updatedAt: -1 }, fields: { messages: 0 }, limit: 100 }
  ).fetchAsync();
}

export async function deleteOwnConversation(conversationId: string, user: UserRef) {
  await requireOwnConversation(conversationId, user);
  await AiConversations.removeAsync({ _id: conversationId, userId: user._id });
  return true;
}
