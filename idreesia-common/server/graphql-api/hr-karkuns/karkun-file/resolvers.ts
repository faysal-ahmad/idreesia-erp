import { KarkunFiles } from 'meteor/idreesia-common/server/collections/hr';
import {
  abortKarkunFileUpload,
  completeKarkunFileUpload,
  createKarkunFileUpload,
  deleteKarkunFile,
  getKarkunFileDownload,
  listKarkunFiles,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-files';
import type { KarkunFileOwnerTypeValue } from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { assertCanAccessKarkunFiles, assertCanSeeKarkunFileOwner } from './access';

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
  const file = await KarkunFiles.findOneAsync({ _id: { $eq: fileId } });
  assertCanAccessKarkunFiles(user, file?.ownerType ?? '', level);
  if (file) await assertCanSeeKarkunFileOwner(user, file.ownerType, file.ownerId);
}

export default {
  Query: {
    hrKarkunFiles: async (
      _obj: unknown,
      { ownerType, ownerId }: { ownerType: KarkunFileOwnerTypeValue; ownerId: string },
      { user }: ResolverContext
    ) => {
      assertCanAccessKarkunFiles(user, ownerType, 'view');
      await assertCanSeeKarkunFileOwner(user, ownerType, ownerId);
      return listKarkunFiles(ownerType, ownerId);
    },

    hrKarkunFileDownload: async (
      _obj: unknown,
      { _id, inline }: { _id: string; inline?: boolean },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'view');
      return getKarkunFileDownload(_id, { inline: !!inline });
    },
  },

  Mutation: {
    createHrKarkunFileUpload: async (
      _obj: unknown,
      args: {
        ownerType: KarkunFileOwnerTypeValue;
        ownerId: string;
        fileName: string;
        mimeType: string;
        size: number;
        name?: string;
      },
      { user }: ResolverContext
    ) => {
      assertCanAccessKarkunFiles(user, args.ownerType, 'manage');
      await assertCanSeeKarkunFileOwner(user, args.ownerType, args.ownerId);
      return createKarkunFileUpload(args, user);
    },

    completeHrKarkunFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'manage');
      return completeKarkunFileUpload(uploadId, user);
    },

    abortHrKarkunFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, uploadId, 'manage');
      await abortKarkunFileUpload(uploadId, user);
      return true;
    },

    deleteHrKarkunFile: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await assertCanAccessFile(user, _id, 'manage');
      await deleteKarkunFile(_id, user);
      return true;
    },
  },
};
