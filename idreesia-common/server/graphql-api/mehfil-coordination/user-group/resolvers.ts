import {
  addGroupMember,
  createUserGroup,
  deleteUserGroup,
  listUserGroups,
  removeGroupMember,
  updateUserGroup,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';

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
    mehfilCoordinationUserGroups: async () => listUserGroups(),

  },

  Mutation: {
    createMehfilCoordinationUserGroup: async (
      _obj: unknown,
      values: { name: string; description?: string },
      { user }: ResolverContext
    ) => createUserGroup(values, user),

    updateMehfilCoordinationUserGroup: async (
      _obj: unknown,
      values: { _id: string; name: string; description?: string },
      { user }: ResolverContext
    ) => updateUserGroup(values, user),

    deleteMehfilCoordinationUserGroup: async (_obj: unknown, { _id }: { _id: string }) =>
      deleteUserGroup(_id),

    addMehfilCoordinationGroupMember: async (_obj: unknown, { groupId, karkunId }: AddMemberArgs) =>
      addGroupMember(groupId, karkunId),

    removeMehfilCoordinationGroupMember: async (_obj: unknown, { groupId, userId }: RemoveMemberArgs) =>
      removeGroupMember(groupId, userId),
  },
};
