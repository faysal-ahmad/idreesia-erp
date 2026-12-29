import { ConversationSource } from 'meteor/idreesia-common/constants/correspondence';
import {
  addContactNote,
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
  getRelationship,
  getTimeline,
  hasLetter,
  listActiveConversations,
  listPersonConversations,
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
  loadMany(ids: string[]): Promise<Array<T | Error | undefined>>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: {
      people: Loader<unknown>;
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
    personWithIssue: async (
      { personWithIssueId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.people.load(personWithIssueId),
    personReporting: async (
      { personReportingId }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.people.load(personReportingId),
    relationship: async ({
      personReportingId,
      personWithIssueId,
    }: CorrespondenceConversationDocument) =>
      personReportingId === personWithIssueId
        ? null
        : getRelationship(personReportingId, personWithIssueId),
    issueCategories: async (
      { issueCategoryIds }: CorrespondenceConversationDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.issueCategories.loadMany(issueCategoryIds),
    hasLetter: async ({ _id }: CorrespondenceConversationDocument) => hasLetter(_id as string),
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
    correspondencePersonConversations: async (
      _obj: unknown,
      { personId }: { personId: string }
    ) => listPersonConversations(personId),
    correspondenceActiveConversations: async (
      _obj: unknown,
      { personWithIssueId }: { personWithIssueId: string }
    ) => listActiveConversations(personWithIssueId),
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
    addCorrespondenceCallNote: done(
      (
        args: { conversationId: string; personReportingId: string; text: string },
        user
      ) => addContactNote({ ...args, source: ConversationSource.CALL }, user)
    ),
    addCorrespondenceLetterNote: done((args: { conversationId: string; text: string }, user) =>
      addContactNote({ ...args, source: ConversationSource.LETTER }, user)
    ),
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
