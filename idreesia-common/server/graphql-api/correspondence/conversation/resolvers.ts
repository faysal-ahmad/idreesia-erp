import {
  addNotes,
  addResponse,
  closeConversation,
  completeFollowUp,
  createConversationFromLetter,
  createTranscriptionToken,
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
  requestInformation,
  searchConversations,
  searchConversationsInState,
  type CallInput,
  type ConversationActionInput,
  type ConversationFilter,
  type LetterInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type { CorrespondenceConversationDocument } from 'meteor/idreesia-common/server/collections/correspondence';

interface Loader<T> {
  load(id: string): Promise<T | undefined>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: {
      conversationCounts: Loader<number>;
      customers: Loader<unknown>;
      issueCategories: Loader<unknown>;
    };
  };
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
    otherConversationCount: async (
      { customerId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => Math.max(((await loaders.correspondence.conversationCounts.load(customerId)) ?? 0) - 1, 0),
    issueCategory: async (
      { issueCategoryId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (issueCategoryId ? loaders.correspondence.issueCategories.load(issueCategoryId) : null),
  },

  Query: {
    pagedCorrespondenceConversations: async (
      _obj: unknown,
      { filter }: { filter?: (ConversationFilter & { states?: string[] | null }) | null }
    ) => searchConversations(filter ?? {}),
    pagedCorrespondenceConversationsInState: async (
      _obj: unknown,
      { state, filter }: { state: string; filter?: ConversationFilter | null }
    ) => searchConversationsInState({ ...filter, state }),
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
    createCorrespondenceConversationFromLetter: async (
      _obj: unknown,
      input: LetterInput,
      { user }: ResolverContext
    ) => createConversationFromLetter(input, user),
    createCorrespondenceTranscriptionToken: async () => createTranscriptionToken(),
    closeCorrespondenceConversation: done((args: ConversationActionInput, user) =>
      closeConversation(args, { type: 'user', user })
    ),
    recordCorrespondenceCallerFollowUp: done(recordCallerFollowUp),
    addCorrespondenceNotes: done(addNotes),
    requestCorrespondenceInformation: done(requestInformation),
    provideCorrespondenceInformation: done(provideInformation),
    declineCorrespondenceInformationRequest: done(declineInformationRequest),
    addCorrespondenceResponse: done(addResponse),
    deliverCorrespondenceResponse: done(deliverResponse),
    completeCorrespondenceFollowUp: done(completeFollowUp),
  },
};
