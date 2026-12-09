import { values } from 'meteor/idreesia-common/utilities/lodash';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { Permissions as PermissionConstants } from 'meteor/idreesia-common/constants';
import { DataSource } from 'meteor/idreesia-common/constants';
import { StorePermissionValues } from 'meteor/idreesia-common/constants/stores-permissions';
import { hasAnyStorePermission } from 'meteor/idreesia-common/server/business-logic/inventory/store-access';
import { ChatError } from 'meteor/idreesia-common/server/chat';
import {
  checkUserAccountAvailability,
  clearLoginBlocks,
  createChatAccount,
  createServiceAccount,
  createUser,
  disableTwoFactor,
  enableTwoFactor,
  findOneUser,
  resolveEffectiveAccess,
  getLoginBlockStatus,
  recordUserLogin,
  registerUser,
  resetTwoFactor,
  resetUserPassword,
  searchUsers,
  setSuperAdmin,
  setUserPermissions,
  startTwoFactorSetup,
  updateUser,
} from 'meteor/idreesia-common/server/business-logic/admin';
import { isCurrentEmployee } from 'meteor/idreesia-common/server/business-logic/hr-employees/self-service';
import {
  hasOnePermission,
  isSuperAdmin,
} from 'meteor/idreesia-common/server/graphql-api/security';

interface UserType {
  _id: string;
  chatUserId?: string;
  personId?: string;
  username?: string;
  permissions?: string[];
  displayName?: string;
}

interface PersonRecord {
  sharedData?: {
    name?: string;
  };
}

interface ResolverContext {
  user?: {
    _id: string;
    username?: string;
    locked?: boolean;
    isSuperAdmin?: boolean;
    permissions?: string[];
  };
  /** Hashed login token the request came with. */
  loginTokenHash?: string | null;
  /** Address of the client that sent the request. */
  clientAddress?: string | null;
}

interface UserArgs extends Record<string, unknown> {
  _id: string;
  ids?: Array<string | null | undefined>;
  displayName: string;
  email: string;
}

function requireUser(user: ResolverContext['user']) {
  if (!user) {
    throw new Error('User is required.');
  }
  return user;
}

export default {
  UserType: {
    hasChatAccount: (userType: UserType) => !!userType.chatUserId,
    loginBlockedAddresses: async (userType: UserType) =>
      (await getLoginBlockStatus(userType._id)).blockedAddresses,
    untrustedLoginAddressesBlocked: async (userType: UserType) =>
      (await getLoginBlockStatus(userType._id)).untrustedAddressesBlocked,

    person: async (userType: UserType) => {
      if (!userType.personId) return null;
      return People.findOneAsync(userType.personId);
    },

    karkun: async (userType: UserType) => {
      if (!userType.personId) return null;
      return People.findOneAsync(userType.personId);
    },

    isCurrentEmployee: async (userType: UserType) => isCurrentEmployee(userType),
  },

  Query: {
    pagedUsers: async (_obj: unknown, { filter }: { filter: Record<string, unknown> }) =>
      searchUsers(filter),

    userById: async (
      _obj: unknown,
      { _id }: Pick<UserArgs, '_id'>,
      { user }: ResolverContext
    ) => {
      if (!_id || !user) {
        return null;
      }

      const _user = await findOneUser(_id);
      if (_user.isSuperAdmin) {
        _user.permissions = values(PermissionConstants);
      }

      return _user;
    },

    currentUser: async (_obj: unknown, _args: unknown, { user }: ResolverContext) => {
      if (!user) return null;
      const _user = await findOneUser(user._id);
      if (isSuperAdmin(_user)) {
        _user.permissions = values(PermissionConstants);
      } else {
        // Includes the access granted by the user's groups.
        const { permissions } = await resolveEffectiveAccess(_user);
        _user.permissions = permissions;
      }

      // Whether the Stores module is open to them: they hold a permission on
      // at least one store, or manage the stores or their permissions.
      return {
        ..._user,
        hasStoreAccess:
          hasOnePermission(_user, [
            PermissionConstants.IN_MANAGE_PHYSICAL_STORES,
            PermissionConstants.IN_MANAGE_PHYSICAL_STORE_PERMISSIONS,
          ]) || (await hasAnyStorePermission(_user, StorePermissionValues)),
      };
    },

    userAccountAvailability: async (
      _obj: unknown,
      { userName, email }: { userName?: string | null; email?: string | null }
    ) => checkUserAccountAvailability({ userName, email }),

    userNames: async (_obj: unknown, { ids }: Pick<UserArgs, 'ids'>) => {
      const names: Array<string | undefined> = [];
      if (!ids) return names;

      for (const _id of ids) {
        if (!_id) {
          names.push(undefined);
          continue;
        }

        const user = await Users.findOneAsync(_id);
        if (!user) {
          names.push(undefined);
        } else if (user.personId) {
          const person = (await People.findOneAsync(
            user.personId
          )) as PersonRecord | null;
          names.push(person?.sharedData?.name);
        } else {
          names.push(user.displayName);
        }
      }

      return names;
    },
  },

  Mutation: {
    registerUser: async (
      _obj: unknown,
      { displayName, email }: Pick<UserArgs, 'displayName' | 'email'>,
      { clientAddress }: ResolverContext
    ) => registerUser({ displayName, email }, clientAddress),

    createUser: async (
      _obj: unknown,
      params: Record<string, unknown>,
      { user }: ResolverContext
    ) => createUser(params, requireUser(user), DataSource.ADMIN),

    createServiceAccount: async (
      _obj: unknown,
      params: { userName: string; displayName?: string },
      { user }: ResolverContext
    ) => createServiceAccount(params, requireUser(user), DataSource.ADMIN),

    updateUser: async (
      _obj: unknown,
      params: Record<string, unknown>,
      { user }: ResolverContext
    ) => updateUser(params, requireUser(user), DataSource.ADMIN),

    resetUserPassword: async (
      _obj: unknown,
      params: { userId: string; password: string },
      { user }: ResolverContext
    ) => resetUserPassword(params, requireUser(user), DataSource.ADMIN),

    setPermissions: async (
      _obj: unknown,
      params: { userId: string; permissions: string[] },
      { user }: ResolverContext
    ) => setUserPermissions(params, requireUser(user), DataSource.ADMIN),

    createChatAccount: async (
      _obj: unknown,
      params: { userId: string },
      { user }: ResolverContext
    ) => {
      try {
        return await createChatAccount(
          params,
          requireUser(user),
          DataSource.ADMIN
        );
      } catch (error) {
        if (error instanceof ChatError) {
          throw new Error(`Chat: ${error.message}`);
        }
        throw error;
      }
    },

    startTwoFactorSetup: async (
      _obj: unknown,
      _args: unknown,
      { user }: ResolverContext
    ) => startTwoFactorSetup(requireUser(user)),

    enableTwoFactor: async (
      _obj: unknown,
      params: { code: string },
      { user, loginTokenHash }: ResolverContext
    ) =>
      enableTwoFactor(
        { ...params, currentLoginTokenHash: loginTokenHash },
        requireUser(user),
        DataSource.ADMIN
      ),

    disableTwoFactor: async (
      _obj: unknown,
      params: { code: string },
      { user }: ResolverContext
    ) => disableTwoFactor(params, requireUser(user), DataSource.ADMIN),

    resetTwoFactor: async (
      _obj: unknown,
      params: { userId: string },
      { user }: ResolverContext
    ) => resetTwoFactor(params, requireUser(user), DataSource.ADMIN),

    clearLoginBlocks: async (
      _obj: unknown,
      params: { userId: string },
      { user }: ResolverContext
    ) => clearLoginBlocks(params, requireUser(user), DataSource.ADMIN),

    setSuperAdmin: async (
      _obj: unknown,
      params: { userId: string; isSuperAdmin: boolean },
      { user }: ResolverContext
    ) => setSuperAdmin(params, requireUser(user), DataSource.ADMIN),

    updateLoginTime: async (_obj: unknown, _args: unknown, { user }: ResolverContext) => {
      if (user) await recordUserLogin(user._id, DataSource.ADMIN);

      return 1;
    },

    updateLastActiveTime: async (_obj: unknown, _args: unknown, { user }: ResolverContext) => {
      if (user) {
        await Users.updateAsync(user._id, {
          $set: {
            lastActiveAt: new Date(),
          },
        });
      }

      return 1;
    },
  },
};
