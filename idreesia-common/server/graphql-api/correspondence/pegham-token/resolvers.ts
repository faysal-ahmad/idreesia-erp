import {
  cancelToken,
  closeToken,
  listPersonTokens,
  searchTokens,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondencePeghamTokenDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: {
      conversations: { load(id: string): Promise<{ conversationNumber: string } | undefined> };
      people: { load(id: string): Promise<{ name: string } | undefined> };
    };
  };
}

export default {
  CorrespondencePeghamTokenType: {
    conversationNumber: async (
      { conversationId }: CorrespondencePeghamTokenDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (await loaders.correspondence.conversations.load(conversationId))?.conversationNumber,
    personName: async (
      { personId }: CorrespondencePeghamTokenDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (await loaders.correspondence.people.load(personId))?.name,
  },

  Query: {
    pagedCorrespondencePeghamTokens: async (
      _obj: unknown,
      args: Parameters<typeof searchTokens>[0]
    ) => searchTokens(args),
    correspondencePersonPeghamTokens: async (
      _obj: unknown,
      { personId }: { personId: string }
    ) => listPersonTokens(personId),
  },

  Mutation: {
    closeCorrespondencePeghamToken: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await closeToken(_id, user);
      return true;
    },
    cancelCorrespondencePeghamToken: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => {
      await cancelToken(_id, user);
      return true;
    },
  },
};
