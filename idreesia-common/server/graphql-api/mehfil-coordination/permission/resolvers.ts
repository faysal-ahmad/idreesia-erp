import {
  addCommitteePermission,
  addGroupPermission,
  addPermissionUser,
  listPermissionAssignments,
  searchMehfilCoordinationPermissionKarkuns,
  removeCommitteePermission,
  removeGroupPermission,
  removePermissionUser,
} from 'meteor/idreesia-common/server/business-logic/mehfil-coordination';

interface ResolverContext {
  user: { _id: string };
}

interface AddArgs {
  permissionKey: string;
  karkunId: string;
}

interface GroupArgs {
  permissionKey: string;
  groupId: string;
}

interface CommitteeArgs {
  permissionKey: string;
  committeeId: string;
}

interface RemoveArgs {
  permissionKey: string;
  userId: string;
}

export default {
  Query: {
    mehfilCoordinationPermissionAssignments: async () => listPermissionAssignments(),

    pagedMehfilCoordinationPermissionKarkuns: async (
      _obj: unknown,
      args: {
        name?: string;
        cnicNumber?: string;
        phoneNumber?: string;
        pageIndex?: string;
        pageSize?: string;
      }
    ) => searchMehfilCoordinationPermissionKarkuns(args),
  },

  Mutation: {
    addMehfilCoordinationPermissionCommittee: async (
      _obj: unknown,
      { permissionKey, committeeId }: CommitteeArgs,
      { user }: ResolverContext
    ) => addCommitteePermission(permissionKey, committeeId, user),

    removeMehfilCoordinationPermissionCommittee: async (
      _obj: unknown,
      { permissionKey, committeeId }: CommitteeArgs,
      { user }: ResolverContext
    ) => removeCommitteePermission(permissionKey, committeeId, user),

    addMehfilCoordinationPermissionUser: async (
      _obj: unknown,
      { permissionKey, karkunId }: AddArgs,
      { user }: ResolverContext
    ) => addPermissionUser(permissionKey, karkunId, user),

    removeMehfilCoordinationPermissionUser: async (
      _obj: unknown,
      { permissionKey, userId }: RemoveArgs,
      { user }: ResolverContext
    ) => removePermissionUser(permissionKey, userId, user),

    addMehfilCoordinationPermissionGroup: async (
      _obj: unknown,
      { permissionKey, groupId }: GroupArgs,
      { user }: ResolverContext
    ) => addGroupPermission(groupId, permissionKey, user),

    removeMehfilCoordinationPermissionGroup: async (
      _obj: unknown,
      { permissionKey, groupId }: GroupArgs,
      { user }: ResolverContext
    ) => removeGroupPermission(groupId, permissionKey, user),
  },
};
