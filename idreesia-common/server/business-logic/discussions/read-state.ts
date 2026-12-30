import { MAX_DISCUSSION_UNREAD_COUNT } from 'meteor/idreesia-common/constants/discussions';
import {
  DiscussionMessages,
  DiscussionReadStates,
} from 'meteor/idreesia-common/server/collections/discussions';

import { liveMessages, requireWorkspace } from './internal';

const readStateId = (workspaceId: string, userId: string) => `${workspaceId}:${userId}`;

/**
 * Records that the user has read the discussion up to a time. Never moves
 * back, and never into the future.
 */
export const markDiscussionRead = async (
  workspaceId: string,
  userId: string,
  upTo: Date
): Promise<void> => {
  await requireWorkspace(workspaceId);
  const lastReadAt = new Date(Math.min(upTo.getTime(), Date.now()));
  // One atomic upsert, so two devices marking at once can't undo each other.
  await DiscussionReadStates.rawCollection().updateOne(
    { _id: readStateId(workspaceId, userId) } as object,
    { $max: { lastReadAt }, $setOnInsert: { workspaceId, userId } },
    { upsert: true }
  );
};

/**
 * How many messages by others the user hasn't read, by workspace id: thread
 * replies included, notices not. Counting stops at
 * MAX_DISCUSSION_UNREAD_COUNT. Workspaces with none are left out.
 */
export const countUnreadDiscussionMessages = async (
  workspaceIds: string[],
  userId: string
): Promise<Map<string, number>> => {
  const states = await DiscussionReadStates.find({
    _id: { $in: workspaceIds.map(id => readStateId(id, userId)) },
  }).fetchAsync();
  const lastReadAt = new Map(states.map(state => [state.workspaceId, state.lastReadAt]));

  const counts = await Promise.all(
    workspaceIds.map(async workspaceId => {
      const readUpTo = lastReadAt.get(workspaceId);
      const [result] = await DiscussionMessages.aggregate<{ count: number }>([
        {
          $match: {
            ...liveMessages(workspaceId),
            systemEvent: { $exists: false },
            authorId: { $ne: userId },
            ...(readUpTo ? { createdAt: { $gt: readUpTo } } : {}),
          },
        },
        { $limit: MAX_DISCUSSION_UNREAD_COUNT },
        { $count: 'count' },
      ]);
      return [workspaceId, result?.count ?? 0] as const;
    })
  );
  return new Map(counts.filter(([, count]) => count > 0));
};
