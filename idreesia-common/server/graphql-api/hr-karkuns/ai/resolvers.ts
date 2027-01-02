import {
  deleteOwnConversation,
  getKarkunAiStatus,
  getOwnQueryResult,
  listOwnConversations,
  queryResultExpiresAt,
  requireOwnConversation,
  rerunQueryResult,
  reviewKarkunDocumentContent,
  translateHrKarkunText,
} from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  HrKarkunAiQueryResultType: {
    expiresAt: async result => queryResultExpiresAt(result),
  },

  Query: {
    hrKarkunAiStatus: async () => getKarkunAiStatus(),
    hrKarkunAiConversations: async (obj, args, { user }) => listOwnConversations(user),
    hrKarkunAiConversationById: async (obj, { _id }, { user }) => requireOwnConversation(_id, user),
    hrKarkunAiQueryResult: async (obj, { _id }, { user }) => getOwnQueryResult(_id, user),
  },

  Mutation: {
    translateHrKarkunText: async (obj, args, { user }) => translateHrKarkunText(args, user),
    deleteHrKarkunAiConversation: async (obj, { _id }, { user }) => deleteOwnConversation(_id, user),
    rerunHrKarkunAiQueryResult: async (obj, { _id }, { user }) => rerunQueryResult(_id, user),
    reviewHrKarkunDocumentContent: async (obj, { documentId, content, language }, { user }) =>
      reviewKarkunDocumentContent(user, { documentId, content, language }),
  },
};

export default resolvers;
