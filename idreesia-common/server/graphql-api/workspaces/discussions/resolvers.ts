import {
  getCommitteeDiscussionMembers,
  getMyDiscussionUnreadCounts,
  markCommitteeDiscussionRead,
  type CommitteeDoc,
} from 'meteor/idreesia-common/server/business-logic/admin/committee';
import {
  deleteDiscussionMessage,
  editDiscussionMessage,
  getDiscussionThreadMessages,
  getDiscussionVideoCallParticipantCount,
  getOlderDiscussionMessages,
  getPinnedDiscussionMessages,
  getStarredDiscussionMessages,
  isVideoCallsEnabled,
  joinDiscussionVideoCall,
  reactToDiscussionMessage,
  searchDiscussionMessages,
  sendDiscussionMessage,
  setDiscussionMessagePinned,
  setDiscussionMessageStarred,
  syncDiscussionMessages,
} from 'meteor/idreesia-common/server/business-logic/discussions';

import {
  committeeDiscussionFileUrl,
  DISCUSSION_WRITE_ROLES,
  getDiscussion,
} from './access';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

// Who can be mentioned; only looked up when the text could mention someone.
const participantsFor = (text: string, committee: CommitteeDoc) =>
  text.includes('@') ? getCommitteeDiscussionMembers(committee) : [];

// Who may call each field (committee role) is declared in the schema with
// @checkCommitteeAccess. The resolvers only check that Discussions is enabled
// on the committee; the work is done by the discussions business logic.
const resolvers: ResolverMap = {
  Query: {
    myDiscussionUnreadCounts: async (obj, args, { user }) =>
      getMyDiscussionUnreadCounts(user),

    workspaceDiscussionInfo: async (obj, { committeeId }, context) => {
      const { role, isCoordinator } = getDiscussion(context, committeeId);
      return {
        canPost: DISCUSSION_WRITE_ROLES.includes(role),
        canPin: isCoordinator,
        videoCallsEnabled: isVideoCallsEnabled(),
      };
    },

    workspaceDiscussionVideoCallInfo: async (obj, { committeeId }, context) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return {
        participantCount: await getDiscussionVideoCallParticipantCount(workspaceId),
      };
    },

    workspaceDiscussionSync: async (obj, { committeeId, since }, context) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return syncDiscussionMessages(workspaceId, context.user, {
        since,
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },

    workspaceDiscussionThreadMessages: async (
      obj,
      { committeeId, threadId },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return getDiscussionThreadMessages(workspaceId, context.user, threadId, {
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },

    // Only people with a user name can be mentioned.
    workspaceDiscussionMembers: async (obj, { committeeId }, context) => {
      const { committee } = getDiscussion(context, committeeId);
      const members = await getCommitteeDiscussionMembers(committee);
      return members.filter(member => !!member.username);
    },

    workspaceDiscussionPinnedMessages: async (obj, { committeeId }, context) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return getPinnedDiscussionMessages(workspaceId, context.user, {
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },

    workspaceDiscussionStarredMessages: async (obj, { committeeId }, context) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return getStarredDiscussionMessages(workspaceId, context.user, {
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },

    workspaceDiscussionOlderMessages: async (
      obj,
      { committeeId, before },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return getOlderDiscussionMessages(workspaceId, context.user, {
        before,
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },

    workspaceDiscussionSearchMessages: async (
      obj,
      { committeeId, searchText, offset },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return searchDiscussionMessages(workspaceId, context.user, {
        searchText,
        offset,
        fileUrl: committeeDiscussionFileUrl(committeeId),
      });
    },
  },

  Mutation: {
    workspaceMarkDiscussionRead: async (obj, { committeeId, upTo }, context) => {
      const { committee } = getDiscussion(context, committeeId);
      return markCommitteeDiscussionRead(committee, context.user._id, upTo);
    },

    workspaceJoinDiscussionVideoCall: async (obj, { committeeId }, context) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return joinDiscussionVideoCall(workspaceId, context.user);
    },

    workspaceSendDiscussionMessage: async (
      obj,
      { committeeId, text, threadId },
      context
    ) => {
      const { workspaceId, committee } = getDiscussion(context, committeeId);
      await sendDiscussionMessage(workspaceId, context.user, text, {
        threadId,
        participants: await participantsFor(text, committee),
      });
      return true;
    },

    workspaceReactToDiscussionMessage: async (
      obj,
      { committeeId, messageId, emoji, shouldReact },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return reactToDiscussionMessage(
        workspaceId,
        context.user,
        messageId,
        emoji,
        shouldReact
      );
    },

    workspaceSetDiscussionMessageStarred: async (
      obj,
      { committeeId, messageId, starred },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return setDiscussionMessageStarred(workspaceId, context.user, messageId, starred);
    },

    workspaceSetDiscussionMessagePinned: async (
      obj,
      { committeeId, messageId, pinned },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return setDiscussionMessagePinned(workspaceId, context.user, messageId, pinned);
    },

    workspaceEditDiscussionMessage: async (
      obj,
      { committeeId, messageId, text },
      context
    ) => {
      const { workspaceId, committee } = getDiscussion(context, committeeId);
      return editDiscussionMessage(workspaceId, context.user, messageId, text, {
        participants: await participantsFor(text, committee),
      });
    },

    workspaceDeleteDiscussionMessage: async (
      obj,
      { committeeId, messageId },
      context
    ) => {
      const { workspaceId } = getDiscussion(context, committeeId);
      return deleteDiscussionMessage(workspaceId, context.user, messageId);
    },
  },
};

export default resolvers;
