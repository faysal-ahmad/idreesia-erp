import { Random } from 'meteor/random';

import {
  CorrespondenceAiChats,
  type CorrespondenceAiChatDocument,
  type CorrespondenceAiMessage,
} from 'meteor/idreesia-common/server/collections/correspondence';

import { aiError } from './errors';

/**
 * Threads with the AI assistant. Each belongs to the user who started it, and only
 * that user can read, continue or delete it.
 */

interface UserRef {
  _id: string;
}

const TITLE_LENGTH = 80;

export async function requireOwnChat(chatId: string, user: UserRef) {
  const chat = await CorrespondenceAiChats.findOneAsync({ _id: chatId, userId: user._id });
  if (!chat) throw aiError('Chat not found.', 'NOT_FOUND');
  return chat;
}

export async function createChat(firstMessage: string, user: UserRef) {
  const now = new Date();
  const chat: CorrespondenceAiChatDocument = {
    _id: Random.id(),
    userId: user._id,
    title: firstMessage.replace(/\s+/g, ' ').trim().slice(0, TITLE_LENGTH) || 'New chat',
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  await CorrespondenceAiChats.insertAsync(chat);
  return chat;
}

export async function appendChatMessages(chatId: string, messages: CorrespondenceAiMessage[]) {
  await CorrespondenceAiChats.updateAsync(chatId, {
    $push: { messages: { $each: messages } },
    $set: { updatedAt: new Date() },
  });
}

/** The user's chats, newest first, without their messages. */
export async function listOwnChats(user: UserRef) {
  return CorrespondenceAiChats.find(
    { userId: user._id },
    { sort: { updatedAt: -1 }, fields: { messages: 0 }, limit: 100 }
  ).fetchAsync();
}

export async function deleteOwnChat(chatId: string, user: UserRef) {
  await requireOwnChat(chatId, user);
  await CorrespondenceAiChats.removeAsync({ _id: chatId, userId: user._id });
  return true;
}
