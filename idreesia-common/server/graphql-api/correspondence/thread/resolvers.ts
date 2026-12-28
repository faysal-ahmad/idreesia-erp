import {
  addMessage,
  addNote,
  changeThreadCategory,
  closeThread,
  declineInformationRequest,
  forwardThread,
  getRequestedQuestionnaires,
  getTimeline,
  listForwardTargets,
  listQuestionnaireOptions,
  provideInformation,
  recordFollowUp,
  reopenThread,
  requestInformation,
  type MessageInput,
  type QuestionnaireAnswerInput,
  type ThreadActionInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';
import type {
  CorrespondenceInformationRequest,
  CorrespondenceThreadDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';

interface Loader<T> {
  load(id: string): Promise<T | undefined>;
}

interface ResolverContext {
  user: { _id: string };
  loaders: {
    correspondence: { inboxes: Loader<{ name: string }>; issueCategories: Loader<unknown> };
  };
}

export default {
  CorrespondenceThreadType: {
    inboxName: async (
      { inboxId }: CorrespondenceThreadDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (await loaders.correspondence.inboxes.load(inboxId))?.name,
    issueCategory: async (
      { issueCategoryId }: CorrespondenceThreadDocument,
      _args: unknown,
      { loaders }: ResolverContext
    ) => loaders.correspondence.issueCategories.load(issueCategoryId),
  },

  CorrespondenceInformationRequestType: {
    inboxName: async (
      { inboxId }: CorrespondenceInformationRequest,
      _args: unknown,
      { loaders }: ResolverContext
    ) => (await loaders.correspondence.inboxes.load(inboxId))?.name,
  },

  Query: {
    correspondenceThreadTimeline: async (_obj: unknown, { threadId }: { threadId: string }) =>
      getTimeline(threadId),
    correspondenceForwardTargets: async (_obj: unknown, { threadId }: { threadId: string }) =>
      listForwardTargets(threadId),
    correspondenceQuestionnaireOptions: async () => listQuestionnaireOptions(),
    correspondenceRequestedQuestionnaires: async (
      _obj: unknown,
      { threadId }: { threadId: string }
    ) => getRequestedQuestionnaires(threadId),
  },

  Mutation: {
    addCorrespondenceMessage: async (
      _obj: unknown,
      { threadId, message }: { threadId: string; message: MessageInput },
      { user }: ResolverContext
    ) => {
      await addMessage(threadId, message, user);
      return true;
    },
    recordCorrespondenceFollowUp: async (
      _obj: unknown,
      args: { threadId: string; text?: string | null },
      { user }: ResolverContext
    ) => {
      await recordFollowUp(args, user);
      return true;
    },
    addCorrespondenceNote: async (
      _obj: unknown,
      { threadId, text }: { threadId: string; text: string },
      { user }: ResolverContext
    ) => {
      await addNote(threadId, text, user);
      return true;
    },
    changeCorrespondenceThreadCategory: async (
      _obj: unknown,
      args: { threadId: string; issueCategoryId: string; version: number },
      { user }: ResolverContext
    ) => {
      await changeThreadCategory(args, user);
      return true;
    },
    forwardCorrespondenceThread: async (
      _obj: unknown,
      args: ThreadActionInput & { inboxId: string },
      { user }: ResolverContext
    ) => {
      await forwardThread(args, user);
      return true;
    },
    requestCorrespondenceInformation: async (
      _obj: unknown,
      args: ThreadActionInput & { questionnaireIds: string[]; inboxId: string },
      { user }: ResolverContext
    ) => {
      await requestInformation(args, user);
      return true;
    },
    provideCorrespondenceInformation: async (
      _obj: unknown,
      args: { threadId: string; requestId: string; answers: QuestionnaireAnswerInput[] },
      { user }: ResolverContext
    ) => {
      await provideInformation(args, user);
      return true;
    },
    declineCorrespondenceInformationRequest: async (
      _obj: unknown,
      args: { threadId: string; requestId: string; note: string },
      { user }: ResolverContext
    ) => {
      await declineInformationRequest(args, user);
      return true;
    },
    closeCorrespondenceThread: async (
      _obj: unknown,
      args: ThreadActionInput,
      { user }: ResolverContext
    ) => {
      await closeThread(args, { type: 'user', user });
      return true;
    },
    reopenCorrespondenceThread: async (
      _obj: unknown,
      args: ThreadActionInput,
      { user }: ResolverContext
    ) => {
      await reopenThread(args, user);
      return true;
    },
  },
};
