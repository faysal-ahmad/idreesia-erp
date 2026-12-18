import { SecurityFiles } from 'meteor/idreesia-common/server/collections/security';
import {
  abortSecurityFileUpload,
  completeSecurityFileUpload,
  createSecurityFileUpload,
  deleteSecurityFile,
  getSecurityFileDownload,
  listSecurityFiles,
} from 'meteor/idreesia-common/server/business-logic/security/security-files';
import type { SecurityFileOwnerTypeValue } from 'meteor/idreesia-common/constants/security/incidents';

import {
  assertCanAccessSecurityFiles,
  assertCanSeeSecurityFileOwner,
  type SecurityFileAccessLevel,
} from './access';

interface ResolverContext {
  user: {
    _id: string;
    username?: string;
    locked?: boolean;
    isSuperAdmin?: boolean;
    permissions?: string[];
  };
}

/**
 * Checks the user may reach an existing file: the permission for its kind
 * of record, and the record itself (restricted incidents).
 */
async function assertCanAccessFile(
  user: ResolverContext['user'],
  fileId: string,
  level: SecurityFileAccessLevel
) {
  const file = await SecurityFiles.findOneAsync({ _id: { $eq: fileId } });
  assertCanAccessSecurityFiles(user, file?.ownerType ?? '', level);
  if (file) await assertCanSeeSecurityFileOwner(user, file.ownerType, file.ownerId);
}

export default {
  Query: {
    securityFiles: async (
      _obj: unknown,
      { ownerType, ownerId }: { ownerType: SecurityFileOwnerTypeValue; ownerId: string },
      { user }: ResolverContext
    ) => {
      assertCanAccessSecurityFiles(user, ownerType, 'view');
      await assertCanSeeSecurityFileOwner(user, ownerType, ownerId);
      return listSecurityFiles(ownerType, ownerId);
    },

    securityFileDownload: async (
      _obj: unknown,
      { _id, inline }: { _id: string; inline?: boolean },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'view');
      return getSecurityFileDownload(_id, { inline: !!inline });
    },
  },

  Mutation: {
    createSecurityFileUpload: async (
      _obj: unknown,
      args: {
        ownerType: SecurityFileOwnerTypeValue;
        ownerId: string;
        fileName: string;
        mimeType: string;
        size: number;
        name?: string;
      },
      { user }: ResolverContext
    ) => {
      assertCanAccessSecurityFiles(user, args.ownerType, 'add');
      await assertCanSeeSecurityFileOwner(user, args.ownerType, args.ownerId);
      return createSecurityFileUpload(args, user);
    },

    completeSecurityFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'add');
      return completeSecurityFileUpload(uploadId, user);
    },

    abortSecurityFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'add');
      await abortSecurityFileUpload(uploadId, user);
      return true;
    },

    deleteSecurityFile: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'delete');
      await deleteSecurityFile(_id, user);
      return true;
    },
  },
};
