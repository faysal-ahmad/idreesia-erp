import {
  SecurityAreas,
  SecurityIncidentCategories,
} from 'meteor/idreesia-common/server/collections/security';
import {
  countSecurityAreaUses,
  countSecurityIncidentCategoryUses,
  createSecurityArea,
  createSecurityIncidentCategory,
  removeSecurityArea,
  removeSecurityIncidentCategory,
  updateSecurityArea,
  updateSecurityIncidentCategory,
} from 'meteor/idreesia-common/server/business-logic/security/incident-setup';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityIncidentCategoryType: {
    usedCount: async category =>
      (await countSecurityIncidentCategoryUses([category._id])).get(category._id) ?? 0,
  },

  SecurityAreaType: {
    usedCount: async area => (await countSecurityAreaUses([area._id])).get(area._id) ?? 0,
  },

  Query: {
    allSecurityIncidentCategories: async () =>
      SecurityIncidentCategories.find({}, { sort: { name: 1 } }).fetchAsync(),
    allSecurityAreas: async () => SecurityAreas.find({}, { sort: { name: 1 } }).fetchAsync(),
  },

  Mutation: {
    createSecurityIncidentCategory: async (obj, values, { user }) =>
      createSecurityIncidentCategory(values, user),
    updateSecurityIncidentCategory: async (obj, { _id, ...values }, { user }) =>
      updateSecurityIncidentCategory(_id, values, user),
    removeSecurityIncidentCategory: async (obj, { _id }, { user }) =>
      removeSecurityIncidentCategory(_id, user),

    createSecurityArea: async (obj, values, { user }) => createSecurityArea(values, user),
    updateSecurityArea: async (obj, { _id, ...values }, { user }) =>
      updateSecurityArea(_id, values, user),
    removeSecurityArea: async (obj, { _id }, { user }) => removeSecurityArea(_id, user),
  },
};

export default resolvers;
