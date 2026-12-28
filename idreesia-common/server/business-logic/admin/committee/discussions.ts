import { GraphQLError } from 'graphql';

import { CommitteeFeatureKeys } from 'meteor/idreesia-common/constants/organization';
import {
  countUnreadDiscussionMessages,
  discussionsModule,
  DISCUSSIONS_MODULE,
  findDiscussionsWorkspace,
  getDiscussionUsers,
  markDiscussionRead,
  parseDiscussionTime,
  restoreDiscussionsWorkspace,
  type DiscussionUser,
} from 'meteor/idreesia-common/server/business-logic/discussions';
import {
  findUsersByPersonIds,
} from 'meteor/idreesia-common/server/business-logic/admin/users';
import { Committees } from 'meteor/idreesia-common/server/collections/admin';
import { markNotificationsReadUpTo } from 'meteor/idreesia-common/server/headless';

import { canReadDiscussion, hasDiscussionRole } from './discussion-roles';
import type { CommitteeDoc, CommitteeFeatureHandler } from './types';

// The ERP user of one person, if they have one.
const personUserId = async (personId: string) => {
  const [user] = await findUsersByPersonIds([personId]);
  return (user?._id as string | undefined) || null;
};

const workspaceRef = (workspaceId: string) => ({
  module: DISCUSSIONS_MODULE,
  workspaceId,
});

/**
 * Discussions: the committee members talk in a discussions workspace.
 * - Enable restores the committee's previous workspace when it still exists,
 *   otherwise creates a new one.
 * - Disable archives the workspace, keeping its history for a later
 *   re-enable.
 * Who may take part follows the members' roles, so nothing is kept per
 * member; joining or leaving only leaves a notice in the discussion.
 */
export const discussionsHandler: CommitteeFeatureHandler = {
  async enable(committee, userId) {
    let workspaceId: string | undefined;
    if (committee.discussionsWorkspaceId) {
      const existing = await findDiscussionsWorkspace(
        committee.discussionsWorkspaceId
      );
      if (existing) {
        if (existing.deletedAt) {
          await restoreDiscussionsWorkspace(existing._id, userId);
        }
        workspaceId = existing._id;
      }
    }
    if (!workspaceId) {
      workspaceId = (
        await discussionsModule.createWorkspace({
          name: committee.name,
          createdBy: userId,
          metadata: { committeeId: committee._id },
        })
      ).workspaceId;
    }

    return { discussionsWorkspaceId: workspaceId };
  },

  async disable(committee, userId) {
    if (!committee.discussionsWorkspaceId) return;
    const existing = await findDiscussionsWorkspace(
      committee.discussionsWorkspaceId
    );
    if (existing && !existing.deletedAt) {
      await discussionsModule.archiveWorkspace(workspaceRef(existing._id), userId);
    }
  },

  async memberAdded(committee, karkunId, role) {
    if (!committee.discussionsWorkspaceId) return;
    if (!hasDiscussionRole(role)) return;
    const userId = await personUserId(karkunId);
    if (userId) {
      await discussionsModule.addUser(
        workspaceRef(committee.discussionsWorkspaceId),
        userId
      );
    }
  },

  async memberRemoved(committee, karkunId) {
    if (!committee.discussionsWorkspaceId) return;
    const member = (committee.members ?? []).find(m => m.karkunId === karkunId);
    if (!hasDiscussionRole(member?.role)) return;
    const userId = await personUserId(karkunId);
    if (userId) {
      await discussionsModule.removeUser(
        workspaceRef(committee.discussionsWorkspaceId),
        userId
      );
    }
  },
};

const isDiscussionsEnabled = (committee: CommitteeDoc) =>
  !!committee.discussionsWorkspaceId &&
  !!committee.features?.includes(CommitteeFeatureKeys.DISCUSSIONS);

/**
 * The discussions workspace behind a committee's discussions. Throws when
 * the committee doesn't have Discussions enabled.
 */
export const getCommitteeDiscussionsWorkspaceId = (
  committee: CommitteeDoc
): string => {
  if (!isDiscussionsEnabled(committee)) {
    throw new GraphQLError('Discussions are not enabled for this committee.', {
      extensions: { code: 'NOT_FOUND' },
    });
  }
  return committee.discussionsWorkspaceId!;
};

/**
 * The people taking part in the committee's discussion: its coordinators and
 * members who have an ERP user, by name. They are who can be mentioned.
 */
export const getCommitteeDiscussionMembers = async (
  committee: CommitteeDoc
): Promise<DiscussionUser[]> => {
  const personIds = (committee.members ?? [])
    .filter(member => hasDiscussionRole(member.role))
    .map(member => member.karkunId);
  if (personIds.length === 0) return [];
  const users = await findUsersByPersonIds(personIds);
  const members = await getDiscussionUsers(
    users.filter(user => !user.locked).map(user => user._id)
  );
  return [...members.values()].sort((a, b) =>
    (a.name ?? '').localeCompare(b.name ?? '')
  );
};

/**
 * Records that the user has read the committee's discussion up to a time (an
 * ISO string), and with it the mentions they were notified about.
 */
export const markCommitteeDiscussionRead = async (
  committee: CommitteeDoc,
  userId: string,
  upTo: string
): Promise<true> => {
  const readUpTo = parseDiscussionTime(upTo, 'The time');
  await markDiscussionRead(
    getCommitteeDiscussionsWorkspaceId(committee),
    userId,
    readUpTo
  );
  await markNotificationsReadUpTo(
    userId,
    { committeeId: committee._id, module: DISCUSSIONS_MODULE },
    readUpTo
  );
  return true;
};

export interface DiscussionUnreadCount {
  committeeId: string;
  unreadCount: number;
}

/**
 * Unread discussion messages of the user, one row per committee that has any:
 * the committees they are on with a role that may read the discussion.
 */
export const getMyDiscussionUnreadCounts = async (
  user: { _id?: string; personId?: string } | null | undefined
): Promise<DiscussionUnreadCount[]> => {
  if (!user?._id || !user.personId) return [];
  const committees = (await Committees.find({
    'members.karkunId': user.personId,
    features: CommitteeFeatureKeys.DISCUSSIONS,
  }).fetchAsync()) as unknown as CommitteeDoc[];
  const readable = committees.filter(
    committee =>
      isDiscussionsEnabled(committee) &&
      (committee.members ?? []).some(
        member => member.karkunId === user.personId && canReadDiscussion(member.role)
      )
  );

  const counts = await countUnreadDiscussionMessages(
    readable.map(committee => committee.discussionsWorkspaceId!),
    user._id
  );
  return readable.flatMap(committee => {
    const unreadCount = counts.get(committee.discussionsWorkspaceId!);
    return unreadCount ? [{ committeeId: committee._id, unreadCount }] : [];
  });
};
