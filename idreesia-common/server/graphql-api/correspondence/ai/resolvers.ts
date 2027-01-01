import {
  deleteOwnChat,
  getCorrespondenceAiStatus,
  getOwnQueryResult,
  listOwnChats,
  queryResultExpiresAt,
  requireOwnChat,
  rerunQueryResult,
  translateCorrespondenceText,
} from 'meteor/idreesia-common/server/business-logic/correspondence-ai';

type ResolverField = ((...args: any[]) => any) | ResolverMap;
interface ResolverMap {
  [key: string]: ResolverField;
}

const resolvers: ResolverMap = {
  CorrespondenceAiQueryResultType: {
    expiresAt: async result => queryResultExpiresAt(result),
  },

  Query: {
    correspondenceAiStatus: async () => getCorrespondenceAiStatus(),
    correspondenceAiChats: async (obj, args, { user }) => listOwnChats(user),
    correspondenceAiChatById: async (obj, { _id }, { user }) => requireOwnChat(_id, user),
    correspondenceAiQueryResult: async (obj, { _id }, { user }) => getOwnQueryResult(_id, user),
  },

  Mutation: {
    translateCorrespondenceText: async (obj, args, { user }) =>
      translateCorrespondenceText(args, user),
    deleteCorrespondenceAiChat: async (obj, { _id }, { user }) => deleteOwnChat(_id, user),
    rerunCorrespondenceAiQueryResult: async (obj, { _id }, { user }) => rerunQueryResult(_id, user),
  },
};

export default resolvers;
