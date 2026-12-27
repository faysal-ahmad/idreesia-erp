import {
  addMessage,
  addNote,
  closeConversation,
  forwardConversation,
  getConversation,
  getTimeline,
  listForwardTargets,
  searchConversations,
  setIssueCategories,
  startConversation,
  type ConversationFilter,
  type MessageInput,
  type StartConversationInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondenceConversationDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface Loader<T> {
  load(id: string): Promise<T | undefined>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: {
      customers: Loader<unknown>;
      inboxes: Loader<{ name: string }>;
      issueCategories: Loader<unknown>;
    };
  };
}

export default {
  CorrespondenceConversationType: {
    inboxName: async (
      { inboxId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (await loaders.correspondence.inboxes.load(inboxId))?.name,
    customer: async (
      { customerId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.customers.load(customerId),
    issueCategories: async (
      { issueCategoryIds }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) =>
      (
        await Promise.all(
          issueCategoryIds.map(id => loaders.correspondence.issueCategories.load(id))
        )
      ).filter(Boolean),
  },

  Query: {
    pagedCorrespondenceConversations: async (
      _obj: unknown,
      { inboxId, filter }: { inboxId: string; filter?: Omit<ConversationFilter, 'inboxId'> | null }
    ) => searchConversations({ ...filter, inboxId }),
    correspondenceConversationById: async (_obj: unknown, { _id }: { _id: string }) =>
      getConversation(_id),
    correspondenceConversationTimeline: async (
      _obj: unknown,
      { conversationId }: { conversationId: string }
    ) => getTimeline(conversationId),
    correspondenceForwardTargets: async (
      _obj: unknown,
      { conversationId }: { conversationId: string }
    ) => listForwardTargets(conversationId),
  },

  Mutation: {
    startCorrespondenceConversation: async (
      _obj: unknown,
      input: StartConversationInput,
      { user }: ResolverContext
    ) => startConversation(input, user),
    addCorrespondenceMessage: async (
      _obj: unknown,
      { conversationId, message }: { conversationId: string; message: MessageInput },
      { user }: ResolverContext
    ) => {
      await addMessage(conversationId, message, user);
      return true;
    },
    addCorrespondenceNote: async (
      _obj: unknown,
      { conversationId, text }: { conversationId: string; text: string },
      { user }: ResolverContext
    ) => {
      await addNote(conversationId, text, user);
      return true;
    },
    setCorrespondenceIssueCategories: async (
      _obj: unknown,
      args: { conversationId: string; issueCategoryIds: string[]; version: number },
      { user }: ResolverContext
    ) => {
      await setIssueCategories(args, user);
      return true;
    },
    forwardCorrespondenceConversation: async (
      _obj: unknown,
      args: { conversationId: string; inboxId: string; note?: string | null; version: number },
      { user }: ResolverContext
    ) => {
      await forwardConversation(args, user);
      return true;
    },
    closeCorrespondenceConversation: async (
      _obj: unknown,
      args: { conversationId: string; note?: string | null; version: number },
      { user }: ResolverContext
    ) => {
      await closeConversation(args, { type: 'user', user });
      return true;
    },
  },
};
