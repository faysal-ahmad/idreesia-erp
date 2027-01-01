import {
  getHrAiSettingsForm,
  updateHrAiSettings,
} from 'meteor/idreesia-common/server/business-logic/admin/system-settings';
import {
  deleteOwnConversation,
  getAiStatus,
  getAiUsageSummary,
  getOwnQueryResult,
  listOwnConversations,
  queryResultExpiresAt,
  requireOwnConversation,
  rerunQueryResult,
  reviewDocumentContent,
  translateHrText,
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
    hrAiSettings: async () => getHrAiSettingsForm(),
    hrAiUsageSummary: async (obj, { month }) => getAiUsageSummary(month),
    hrAiStatus: async () => getAiStatus(),
    hrAiConversations: async (obj, args, { user }) => listOwnConversations(user),
    hrAiConversationById: async (obj, { _id }, { user }) => requireOwnConversation(_id, user),
    hrAiQueryResult: async (obj, { _id }, { user }) => getOwnQueryResult(_id, user),
  },

  Mutation: {
    translateHrText: async (obj, args, { user }) => translateHrText(args, user),
    updateHrAiSettings: async (obj, { values }, { user }) => updateHrAiSettings(values, user),
    deleteHrAiConversation: async (obj, { _id }, { user }) => deleteOwnConversation(_id, user),
    reviewHrDocumentContent: async (obj, { documentId, content, language }, { user }) =>
      reviewDocumentContent(user, { documentId, content, language }),
    rerunHrAiQueryResult: async (obj, { _id }, { user }) => rerunQueryResult(_id, user),
  },
};

export default resolvers;
