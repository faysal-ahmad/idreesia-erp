import {
  activateQuestionnaireDraft,
  createQuestionnaire,
  getQuestionnaire,
  getQuestionnairesToAsk,
  listQuestionnaires,
  removeQuestionnaire,
  saveQuestionnaireDraft,
  updateQuestionnaire,
  type QuestionInput,
  type QuestionnaireValues,
} from 'meteor/idreesia-common/server/business-logic/correspondence';

interface ResolverContext {
  user: { _id: string };
}

interface DraftArgs {
  _id: string;
  revision: number;
}

export default {
  Query: {
    correspondenceQuestionnairesToAsk: async (
      _obj: unknown,
      { issueCategoryIds, onBehalf }: { issueCategoryIds: string[]; onBehalf: boolean }
    ) => getQuestionnairesToAsk(issueCategoryIds, { onBehalf }),
    correspondenceQuestionnaires: async () => listQuestionnaires(),
    correspondenceQuestionnaireById: async (_obj: unknown, { _id }: { _id: string }) =>
      getQuestionnaire(_id),
  },

  Mutation: {
    createCorrespondenceQuestionnaire: async (
      _obj: unknown,
      values: QuestionnaireValues & { type: string },
      { user }: ResolverContext
    ) => createQuestionnaire(values, user),
    updateCorrespondenceQuestionnaire: async (
      _obj: unknown,
      { _id, ...values }: QuestionnaireValues & { _id: string },
      { user }: ResolverContext
    ) => updateQuestionnaire(_id, values, user),
    removeCorrespondenceQuestionnaire: async (
      _obj: unknown,
      { _id }: { _id: string },
      { user }: ResolverContext
    ) => removeQuestionnaire(_id, user),
    saveCorrespondenceQuestionnaireDraft: async (
      _obj: unknown,
      args: DraftArgs & { questions: QuestionInput[] },
      { user }: ResolverContext
    ) => saveQuestionnaireDraft(args, user),
    activateCorrespondenceQuestionnaireDraft: async (
      _obj: unknown,
      args: DraftArgs,
      { user }: ResolverContext
    ) => activateQuestionnaireDraft(args, user),
  },
};
