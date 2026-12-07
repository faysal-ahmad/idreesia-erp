import { HrFiles } from 'meteor/idreesia-common/server/collections/hr';
import {
  abortHrFileUpload,
  completeHrFileUpload,
  createHrFileUpload,
  deleteHrFile,
  getHrFileDownload,
  listHrFiles,
} from 'meteor/idreesia-common/server/business-logic/hr-employees/hr-files';
import type { HrFileOwnerTypeValue } from 'meteor/idreesia-common/constants/hr/qms';

import { assertCanAccessHrFiles, assertCanSeeHrFileOwner } from './access';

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
 * of record, and the record itself (restricted NCRs).
 */
async function assertCanAccessFile(
  user: ResolverContext['user'],
  fileId: string,
  level: 'view' | 'manage'
) {
  const file = await HrFiles.findOneAsync({ _id: { $eq: fileId } });
  assertCanAccessHrFiles(user, file?.ownerType ?? '', level);
  if (file) await assertCanSeeHrFileOwner(user, file.ownerType, file.ownerId);
}

export default {
  Query: {
    hrFiles: async (
      _obj: unknown,
      { ownerType, ownerId }: { ownerType: HrFileOwnerTypeValue; ownerId: string },
      { user }: ResolverContext
    ) => {
      assertCanAccessHrFiles(user, ownerType, 'view');
      await assertCanSeeHrFileOwner(user, ownerType, ownerId);
      return listHrFiles(ownerType, ownerId);
    },

    hrFileDownload: async (
      _obj: unknown,
      { _id, inline }: { _id: string; inline?: boolean },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'view');
      return getHrFileDownload(_id, { inline: !!inline });
    },
  },

  Mutation: {
    createHrFileUpload: async (
      _obj: unknown,
      args: {
        ownerType: HrFileOwnerTypeValue;
        ownerId: string;
        fileName: string;
        mimeType: string;
        size: number;
        name?: string;
      },
      { user }: ResolverContext
    ) => {
      assertCanAccessHrFiles(user, args.ownerType, 'manage');
      await assertCanSeeHrFileOwner(user, args.ownerType, args.ownerId);
      return createHrFileUpload(args, user);
    },

    completeHrFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'manage');
      return completeHrFileUpload(uploadId, user);
    },

    abortHrFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'manage');
      await abortHrFileUpload(uploadId, user);
      return true;
    },

    deleteHrFile: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'manage');
      await deleteHrFile(_id, user);
      return true;
    },
  },
};
