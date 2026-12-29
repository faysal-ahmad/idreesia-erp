import {
  createLibraryResponse,
  getLibraryResponse,
  listLibraryResponses,
  listLibraryResponsesToUse,
  removeLibraryResponse,
  updateLibraryResponse,
  type LibraryResponseValues,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondenceLibraryResponseDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface ResolverContext {
  user: { _id: string };
  loaders: { correspondence: { issueCategories: { load(id: string): Promise<unknown> } } };
}

export default {
  CorrespondenceLibraryResponseType: {
    issueCategory: async (
      { issueCategoryId }: CorrespondenceLibraryResponseDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (issueCategoryId ? loaders.correspondence.issueCategories.load(issueCategoryId) : null),
  },

  Query: {
    correspondenceLibraryResponses: async () => listLibraryResponses(),
    correspondenceLibraryResponseById: async (_obj: unknown, { _id }: { _id: string }) =>
      getLibraryResponse(_id),
    correspondenceLibraryResponsesToUse: async (
      _obj: unknown,
      { issueCategoryId }: { issueCategoryId?: string | null }
    ) => listLibraryResponsesToUse(issueCategoryId),
  },

  Mutation: {
    createCorrespondenceLibraryResponse: async (
      _obj: unknown,
      values: LibraryResponseValues,
      { user }: ResolverContext
    ) => createLibraryResponse(values, user),
    updateCorrespondenceLibraryResponse: async (
      _obj: unknown,
      { _id, ...values }: LibraryResponseValues & { _id: string },
      { user }: ResolverContext
    ) => updateLibraryResponse(_id, values, user),
    removeCorrespondenceLibraryResponse: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => removeLibraryResponse(_id, user),
  },
};
