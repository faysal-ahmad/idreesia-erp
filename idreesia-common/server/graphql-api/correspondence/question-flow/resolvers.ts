import {
  activateQuestionDraft,
  getActiveQuestions,
  getQuestionDraft,
  saveQuestionDraft,
  type QuestionInput,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

interface DraftArgs {
  issueCategoryId: string;
  revision: number;
}

export default {
  Query: {
    correspondenceActiveQuestions: async (
      _obj: unknown,
      { issueCategoryId }: { issueCategoryId: string }
    ) => getActiveQuestions(issueCategoryId),
    correspondenceQuestionDraft: async (
      _obj: unknown,
      { issueCategoryId }: { issueCategoryId: string }
    ) => getQuestionDraft(issueCategoryId),
  },

  Mutation: {
    saveCorrespondenceQuestionDraft: async (
      _obj: unknown,
      args: DraftArgs & { questions: QuestionInput[] },
      { user }: ResolverContext
    ) => saveQuestionDraft(args, user),
    activateCorrespondenceQuestionDraft: async (
      _obj: unknown,
      args: DraftArgs,
      { user }: ResolverContext
    ) => activateQuestionDraft(args, user),
  },
};
