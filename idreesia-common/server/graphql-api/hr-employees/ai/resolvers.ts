import {
  getHrAiSettings,
  updateHrAiSettings,
} from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  deleteOwnConversation,
  draftDocumentContent,
  draftNcr,
  getAiStatus,
  getAiUsageSummary,
  getOwnQueryResult,
  listOwnConversations,
  queryResultExpiresAt,
  requireOwnConversation,
  rerunQueryResult,
  reviewDocumentContent,
} from 'meteor/idreesia-common/server/business-logic/hr-employees-ai';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrAiQueryResultType: {
    expiresAt: async result => queryResultExpiresAt(result),
  },

  Query: {
    hrAiSettings: async () => getHrAiSettings(),
    hrAiUsageSummary: async (obj, { month }) => getAiUsageSummary(month),
    hrAiStatus: async () => getAiStatus(),
    hrAiConversations: async (obj, args, { user }) => listOwnConversations(user),
    hrAiConversationById: async (obj, { _id }, { user }) => requireOwnConversation(_id, user),
    hrAiQueryResult: async (obj, { _id }, { user }) => getOwnQueryResult(_id, user),
  },

  Mutation: {
    updateHrAiSettings: async (obj, { values }, { user }) => updateHrAiSettings(values, user),
    deleteHrAiConversation: async (obj, { _id }, { user }) => deleteOwnConversation(_id, user),
    draftHrDocumentContent: async (obj, { documentId, notes, baseContent }, { user }) =>
      draftDocumentContent(user, { documentId, notes, baseContent }),
    reviewHrDocumentContent: async (obj, { documentId, content }, { user }) =>
      reviewDocumentContent(user, { documentId, content }),
    draftHrNcr: async (obj, { text }, { user }) => draftNcr(user, { text }),
    rerunHrAiQueryResult: async (obj, { _id }, { user }) => rerunQueryResult(_id, user),
  },
};

export default resolvers;
