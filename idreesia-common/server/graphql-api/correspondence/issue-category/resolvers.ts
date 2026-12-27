import {
  createIssueCategory,
  listIssueCategories,
  listManagedIssueCategories,
  removeIssueCategory,
  updateIssueCategory,
  type IssueCategoryValues,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

export default {
  Query: {
    correspondenceIssueCategories: async () => listIssueCategories(),
    managedCorrespondenceIssueCategories: async () => listManagedIssueCategories(),
  },

  Mutation: {
    createCorrespondenceIssueCategory: async (
      _obj: unknown,
      values: IssueCategoryValues,
      { user }: ResolverContext
    ) => createIssueCategory(values, user),
    updateCorrespondenceIssueCategory: async (
      _obj: unknown,
      { _id, ...values }: IssueCategoryValues & { _id: string },
      { user }: ResolverContext
    ) => updateIssueCategory(_id, values, user),
    removeCorrespondenceIssueCategory: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => removeIssueCategory(_id, user),
  },
};
