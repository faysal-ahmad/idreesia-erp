import {
  addGroupMember,
  createUserGroup,
  deleteUserGroup,
  listUserGroups,
  removeGroupMember,
  updateUserGroup,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

interface AddMemberArgs {
  groupId: string;
  karkunId: string;
}

interface RemoveMemberArgs {
  groupId: string;
  userId: string;
}

export default {
  Query: {
    correspondenceUserGroups: async () => listUserGroups(),
  },

  Mutation: {
    createCorrespondenceUserGroup: async (
      _obj: unknown,
      values: { name: string; description?: string },
      { user }: ResolverContext
    ) => createUserGroup(values, user),

    updateCorrespondenceUserGroup: async (
      _obj: unknown,
      values: { _id: string; name: string; description?: string },
      { user }: ResolverContext
    ) => updateUserGroup(values, user),

    deleteCorrespondenceUserGroup: async (_obj: unknown, { _id }: { _id: string }) =>
      deleteUserGroup(_id),

    addCorrespondenceGroupMember: async (_obj: unknown, { groupId, karkunId }: AddMemberArgs) =>
      addGroupMember(groupId, karkunId),

    removeCorrespondenceGroupMember: async (_obj: unknown, { groupId, userId }: RemoveMemberArgs) =>
      removeGroupMember(groupId, userId),
  },
};
