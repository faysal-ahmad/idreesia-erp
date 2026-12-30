import {
  abortFileUpload,
  completeFileUpload,
  createFileUpload,
  deleteFile,
  getFileLink,
  listFiles,
  type FileUploadInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

export default {
  Query: {
    correspondenceFiles: async (_obj: unknown, { conversationId }: { conversationId: string }) =>
      listFiles(conversationId),
    correspondenceFileLink: async (
      _obj: unknown,
      { _id, inline }: { _id: string; inline: boolean }
    ) => getFileLink(_id, { inline }),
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
    abortCorrespondenceFileUpload: async (
      _obj: unknown,
      { uploadId }: { uploadId: string },
      { user }: ResolverContext
    ) => {
      await abortFileUpload(uploadId, user);
      return true;
    },
    deleteCorrespondenceFile: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await deleteFile(_id, user);
      return true;
    },
  },
};
