import {
  addThreads,
  getConversation,
  searchAllConversations,
  searchConversations,
  startConversation,
  type AllConversationsFilter,
  type ConversationFilter,
  type NewThreadsInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondenceConversationDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface Loader<T> {
  load(id: string): Promise<T | undefined>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: { correspondence: { customers: Loader<unknown>; threads: Loader<unknown[]> } };
}

export default {
  CorrespondenceConversationType: {
    customer: async (
      { customerId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.customers.load(customerId),
    threads: async (
      { _id }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.threads.load(_id as string),
  },

  Query: {
    pagedCorrespondenceConversations: async (
      _obj: unknown,
      { inboxId, filter }: { inboxId: string; filter?: Omit<ConversationFilter, 'inboxId'> | null }
    ) => searchConversations({ ...filter, inboxId }),
    pagedAllCorrespondenceConversations: async (
      _obj: unknown,
      { filter }: { filter?: AllConversationsFilter | null }
    ) => searchAllConversations(filter ?? {}),
    correspondenceConversationById: async (_obj: unknown, { _id }: { _id: string }) =>
      getConversation(_id),
  },

  Mutation: {
    startCorrespondenceConversation: async (
      _obj: unknown,
      input: NewThreadsInput & { customerId: string },
      { user }: ResolverContext
    ) => startConversation(input, user),
    addCorrespondenceThreads: async (
      _obj: unknown,
      input: NewThreadsInput & { conversationId: string },
      { user }: ResolverContext
    ) => addThreads(input, user),
  },
};
