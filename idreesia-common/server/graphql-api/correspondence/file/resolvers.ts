import {
  completeFileUpload,
  createFileUpload,
  discardFileUpload,
  getFileDownload,
  type FileUploadInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

export default {
  Query: {
    correspondenceFileDownload: async (
      _obj: unknown,
      { _id, inline }: { _id: string; inline?: boolean | null },
      { user }: ResolverContext
    ) => getFileDownload(_id, user, { inline: !!inline }),
  },

  Mutation: {
    createCorrespondenceFileUpload: async (
      _obj: unknown,
      input: FileUploadInput,
      { user }: ResolverContext
    ) => createFileUpload(input, user),
    completeCorrespondenceFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => completeFileUpload(uploadId, user),
    discardCorrespondenceFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => discardFileUpload(uploadId, user),
  },
};
