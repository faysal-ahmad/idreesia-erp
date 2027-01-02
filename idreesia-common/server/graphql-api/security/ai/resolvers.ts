import {
  deleteOwnChat,
  getSecurityAiStatus,
  getOwnQueryResult,
  listOwnChats,
  queryResultExpiresAt,
  requireOwnChat,
  rerunQueryResult,
  translateSecurityText,
} from 'meteor/idreesia-common/server/business-logic/security-ai';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  SecurityAiQueryResultType: {
    expiresAt: async result => queryResultExpiresAt(result),
  },

  Query: {
    securityAiStatus: async () => getSecurityAiStatus(),
    securityAiChats: async (obj, args, { user }) => listOwnChats(user),
    securityAiChatById: async (obj, { _id }, { user }) => requireOwnChat(_id, user),
    securityAiQueryResult: async (obj, { _id }, { user }) => getOwnQueryResult(_id, user),
  },

  Mutation: {
    translateSecurityText: async (obj, args, { user }) =>
      translateSecurityText(args, user),
    deleteSecurityAiChat: async (obj, { _id }, { user }) => deleteOwnChat(_id, user),
    rerunSecurityAiQueryResult: async (obj, { _id }, { user }) => rerunQueryResult(_id, user),
  },
};

export default resolvers;
