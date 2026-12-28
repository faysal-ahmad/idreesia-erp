import {
  addMessage,
  addNote,
  addResponse,
  changeConversationCategory,
  closeConversation,
  completeFollowUp,
  declineInformationRequest,
  deliverResponse,
  getRequestedQuestionnaires,
  getConversation,
  getTimeline,
  listCustomerConversations,
  listQuestionnaireOptions,
  logCall,
  provideInformation,
  recordCallerFollowUp,
  reopenConversation,
  requestInformation,
  returnResponse,
  searchInboxConversations,
  searchConversations,
  setFollowUpRequired,
  type CallInput,
  type MessageInput,
  type ConversationActionInput,
  type ConversationFilter,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondenceConversationDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface Loader<T> {
  load(id: string): Promise<T | undefined>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: { correspondence: { customers: Loader<unknown>; issueCategories: Loader<unknown> } };
}

/** A mutation that passes its arguments on, and only says that it was done. */
const done =
  <Args>(action: (args: Args, user: { _id: string }) => Promise<unknown>) =>
  async (_obj: unknown, args: Args, { user }: ResolverContext) => {
    await action(args, user);
    return true;
  };

export default {
  CorrespondenceConversationType: {
    customer: async (
      { customerId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.customers.load(customerId),
    issueCategory: async (
      { issueCategoryId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.issueCategories.load(issueCategoryId),
  },

  Query: {
    pagedCorrespondenceConversations: async (
      _obj: unknown,
      { filter }: { filter?: (ConversationFilter & { states?: string[] | null }) | null }
    ) => searchConversations(filter ?? {}),
    pagedCorrespondenceInboxConversations: async (
      _obj: unknown,
      { inboxId, filter }: { inboxId: string; filter?: ConversationFilter | null }
    ) => searchInboxConversations({ ...filter, inboxId }),
    correspondenceConversationById: async (_obj: unknown, { _id }: { _id: string }) =>
      getConversation(_id),
    correspondenceCustomerConversations: async (
      _obj: unknown,
      { customerId }: { customerId: string }
    ) => listCustomerConversations(customerId),
    correspondenceConversationTimeline: async (
      _obj: unknown,
      { conversationId }: { conversationId: string }
    ) => getTimeline(conversationId),
    correspondenceQuestionnaireOptions: async () => listQuestionnaireOptions(),
    correspondenceRequestedQuestionnaires: async (
      _obj: unknown,
      { conversationId }: { conversationId: string }
    ) => getRequestedQuestionnaires(conversationId),
  },

  Mutation: {
    logCorrespondenceCall: async (_obj: unknown, input: CallInput, { user }: ResolverContext) =>
      logCall(input, user),
    addCorrespondenceMessage: done(
      ({ conversationId, message }: { conversationId: string; message: MessageInput }, user) =>
        addMessage(conversationId, message, user)
    ),
    addCorrespondenceNote: done(
      ({ conversationId, text }: { conversationId: string; text: string }, user) =>
        addNote(conversationId, text, user)
    ),
    closeCorrespondenceConversation: done((args: ConversationActionInput, user) =>
      closeConversation(args, { type: 'user', user })
    ),
    recordCorrespondenceCallerFollowUp: done(recordCallerFollowUp),
    changeCorrespondenceConversationCategory: done(changeConversationCategory),
    requestCorrespondenceInformation: done(requestInformation),
    provideCorrespondenceInformation: done(provideInformation),
    declineCorrespondenceInformationRequest: done(declineInformationRequest),
    addCorrespondenceResponse: done(addResponse),
    returnCorrespondenceResponse: done(returnResponse),
    deliverCorrespondenceResponse: done(deliverResponse),
    setCorrespondenceFollowUpRequired: done(setFollowUpRequired),
    completeCorrespondenceFollowUp: done(completeFollowUp),
    reopenCorrespondenceConversation: done(reopenConversation),
  },
};
