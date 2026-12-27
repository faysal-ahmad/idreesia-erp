import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  MAX_QUESTION_HELP_LENGTH,
  MAX_QUESTION_LENGTH,
  MAX_QUESTION_OPTION_LENGTH,
  QuestionFlowStatus,
  QuestionType,
  type QuestionFlowStatusValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceQuestionFlows,
  type CorrespondenceQuestionFlowDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import {
  structureProblem,
  validateQuestions,
  type FlowQuestion,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import {
  auditSetup,
  boundedText,
  correspondenceError,
  type ActingUser,
} from './internal';

/*
 * The questions agents ask for an issue category. The active ones are used
 * for new conversations and can't be edited. Changes are made in the draft, whose
 * questions are copied over the active ones when it is made active. Both lists
 * are created, empty, with their category. Conversations keep no link to the
 * questions, so the replaced ones are not kept.
 */

export interface QuestionFlow {
  _id: string;
  issueCategoryId: string;
  revision: number;
  questions: FlowQuestion[];
  updatedAt?: Date;
  updatedBy?: string;
}

/** The type and lists of a question as the API passes them. */
export type QuestionInput = Omit<FlowQuestion, 'type' | 'options' | 'askWhen'> & {
  type: string;
  options?: FlowQuestion['options'] | null;
  askWhen?: string[] | null;
};

const present = (flow: CorrespondenceQuestionFlowDocument): QuestionFlow => ({
  _id: flow._id as string,
  issueCategoryId: flow.issueCategoryId,
  revision: flow.revision,
  updatedAt: flow.updatedAt,
  updatedBy: flow.updatedBy,
  questions: flow.questions.map(question => ({
    ...question,
    text: question.text ?? '',
    options: (question.options ?? []).map(option => ({ ...option, label: option.label ?? '' })),
    askWhen: question.askWhen ?? [],
  })),
});

const findFlow = async (issueCategoryId: string, status: QuestionFlowStatusValue) => {
  const flow = await CorrespondenceQuestionFlows.findOneAsync({
    issueCategoryId: { $eq: issueCategoryId },
    status,
  });
  return flow ? present(flow) : null;
};

export const getActiveQuestions = async (issueCategoryId: string): Promise<FlowQuestion[]> =>
  (await findFlow(issueCategoryId, QuestionFlowStatus.ACTIVE))?.questions ?? [];

export const getQuestionDraft = (issueCategoryId: string) =>
  findFlow(issueCategoryId, QuestionFlowStatus.DRAFT);

const changedByOthers = () =>
  correspondenceError(
    'CONFLICT',
    'The draft was changed by someone else. Reload it and try again.'
  );

/** The draft, refused if it changed since the caller last saw it. */
async function getUnchangedDraft(issueCategoryId: string, revision: number) {
  const draft = await getQuestionDraft(issueCategoryId);
  if (!draft || draft.revision !== revision) throw changedByOthers();
  return draft;
}

const audit = (
  flowId: string,
  operationType: string,
  user: ActingUser,
  values: Record<string, unknown>
) => auditSetup(EntityType.CORRESPONDENCE_QUESTION_FLOW, flowId, operationType, user, values);

function cleanQuestions(input: QuestionInput[]): FlowQuestion[] {
  const questions = input.map((question): FlowQuestion => {
    const isChoice = question.type === QuestionType.CHOICE;
    return {
      _id: question._id,
      text: boundedText(question.text, 'A question', MAX_QUESTION_LENGTH) ?? '',
      helpText: boundedText(question.helpText, 'The help text', MAX_QUESTION_HELP_LENGTH),
      type: question.type as FlowQuestion['type'],
      isRequired: !!question.isRequired,
      options: isChoice
        ? (question.options ?? []).map(option => ({
            _id: option._id,
            label: boundedText(option.label, 'An option', MAX_QUESTION_OPTION_LENGTH) ?? '',
          }))
        : [],
      parentId: question.parentId || undefined,
      askWhen: question.parentId ? [...new Set(question.askWhen ?? [])] : [],
    };
  });
  const problem = structureProblem(questions);
  if (problem) throw correspondenceError('BAD_USER_INPUT', problem);
  return questions;
}

/** Saves the draft, finished or not. Pass the revision that was being edited. */
export async function saveQuestionDraft(
  {
    issueCategoryId,
    questions: input,
    revision,
  }: { issueCategoryId: string; questions: QuestionInput[]; revision: number },
  user: ActingUser
): Promise<QuestionFlow> {
  const questions = cleanQuestions(input);
  return runInTransaction(async () => {
    const draft = await getUnchangedDraft(issueCategoryId, revision);
    const updated = await CorrespondenceQuestionFlows.updateAsync(
      { _id: draft._id, status: QuestionFlowStatus.DRAFT, revision },
      {
        $set: {
          questions: questions as CorrespondenceQuestionFlowDocument['questions'],
          revision: revision + 1,
          updatedAt: new Date(),
          updatedBy: user._id,
        },
      }
    );
    if (!updated) throw changedByOthers();
    await audit(draft._id, OperationType.UPDATE, user, {
      issueCategoryId,
      questionCount: questions.length,
    });
    return (await getQuestionDraft(issueCategoryId)) as QuestionFlow;
  });
}

/**
 * Copies the draft's questions over the active ones. The draft stays as it is,
 * for the next changes. Without questions, it turns them off for the category.
 */
export async function activateQuestionDraft(
  { issueCategoryId, revision }: { issueCategoryId: string; revision: number },
  user: ActingUser
): Promise<true> {
  return runInTransaction(async () => {
    const draft = await getUnchangedDraft(issueCategoryId, revision);
    const problems = validateQuestions(draft.questions);
    if (problems.length) {
      throw correspondenceError(
        'BAD_USER_INPUT',
        `The draft isn't finished: ${problems[0].message}`
      );
    }
    const active = await findFlow(issueCategoryId, QuestionFlowStatus.ACTIVE);
    if (!active) throw correspondenceError('NOT_FOUND', 'That issue category was not found.');
    await CorrespondenceQuestionFlows.updateAsync(
      { _id: active._id },
      {
        $set: {
          questions: draft.questions as CorrespondenceQuestionFlowDocument['questions'],
          updatedAt: new Date(),
          updatedBy: user._id,
        },
      }
    );
    // The whole flow, as this is the only record left once it is replaced.
    await audit(active._id, OperationType.UPDATE, user, {
      issueCategoryId,
      status: QuestionFlowStatus.ACTIVE,
      questions: draft.questions,
    });
    return true as const;
  });
}
