import {
  DISCUSSION_MENTIONED_EVENT,
  DISCUSSIONS_MODULE,
} from 'meteor/idreesia-common/constants/discussions';
import type { DiscussionMessageDocument } from 'meteor/idreesia-common/server/collections/discussions';
import { createNotifier } from 'meteor/idreesia-common/server/headless';

import { getDiscussionUsers } from './people';

/**
 * The notification the discussions module publishes: someone mentioned you.
 * One per mentioned user, withdrawn when the mention or the message goes.
 *
 * Publishing is best effort: a failure is logged and never fails the message
 * that caused it.
 */

const notifier = createNotifier(DISCUSSIONS_MODULE);

const MAX_SNIPPET_LENGTH = 100;

const notificationId = (messageId: string, userId: string) =>
  `mention:${messageId}:${userId}`;

const snippetOf = (text: string) => {
  const line = text.replace(/\s+/g, ' ').trim();
  // By character, so an emoji is never cut in half.
  const characters = [...line];
  return characters.length > MAX_SNIPPET_LENGTH
    ? `${characters.slice(0, MAX_SNIPPET_LENGTH).join('')}…`
    : line;
};

const bestEffort = async (description: string, action: () => Promise<unknown>) => {
  try {
    await action();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(`Discussions: could not ${description}:`, error);
  }
};

export const notifyMentions = async (
  message: Pick<
    DiscussionMessageDocument,
    '_id' | 'workspaceId' | 'authorId' | 'text' | 'threadId' | 'createdAt'
  >,
  userIds: string[]
) => {
  if (userIds.length === 0) return;
  // Read here, not in bestEffort: a failed read inside a transaction has
  // already aborted it.
  const authorId = message.authorId!;
  const author = (await getDiscussionUsers([authorId])).get(authorId);
  const eventDetails = `${author?.name ?? 'Someone'} mentioned you: ${snippetOf(message.text ?? '')}`;

  await bestEffort('publish the mentions', async () => {
    for (const userId of userIds) {
      await notifier.publish({
        id: notificationId(message._id, userId),
        workspaceId: message.workspaceId,
        entityType: 'message',
        entityId: message._id,
        eventType: DISCUSSION_MENTIONED_EVENT,
        eventDetails,
        // The message's own time, so that reading the discussion up to the
        // message covers it, also when an edit added the mention later.
        createdAt: message.createdAt,
        recipientUserId: userId,
        actorUserId: authorId,
        ...(message.threadId ? { data: { threadId: message.threadId } } : {}),
      });
    }
  });
};

export const withdrawMentions = (messageId: string, userIds: string[]) =>
  bestEffort('withdraw the mentions', async () => {
    for (const userId of userIds) {
      await notifier.retire(notificationId(messageId, userId));
    }
  });
