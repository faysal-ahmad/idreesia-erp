import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  MAX_QUESTION_HELP_LENGTH,
  MAX_QUESTION_LENGTH,
  MAX_QUESTION_OPTION_LENGTH,
  QUESTIONNAIRE_TYPES,
  type QuestionnaireTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  CorrespondenceIssueCategories,
  CorrespondenceQuestionnaires,
  type CorrespondenceQuestionDocument,
  type CorrespondenceQuestionnaireDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import {
  hasOptions,
  structureProblem,
  validateQuestions,
  type FlowQuestion,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import {
  assertUniqueName,
  auditSetup,
  boundedText,
  correspondenceError,
  requireText,
  type ActingUser,
} from './internal';
import { getIssueCategory, profileIdsOf } from './issue-categories';

/*
 * Questions agents ask when they log a call, or when information is requested.
 * A questionnaire is about the person (profile) or about an issue, which is
 * set when it is created. Issue categories have any number of the issue ones, and
 * a profile one for each person of a call. Several categories can share one.
 *
 * The active questions are the ones asked and can't be edited.
 * Changes are made in the draft, which is copied over the active questions
 * when it is made active. Conversations keep no link to the questions, so the
 * replaced ones are not kept.
 */

export interface QuestionnaireValues {
  name: string;
  description?: string | null;
  isActive: boolean;
}

/** The type and lists of a question as the API passes them. */
export type QuestionInput = Omit<FlowQuestion, 'type' | 'options' | 'askWhen'> & {
  type: string;
  options?: FlowQuestion['options'] | null;
  askWhen?: string[] | null;
};

const presentQuestions = (questions: CorrespondenceQuestionDocument[]): FlowQuestion[] =>
  questions.map(question => ({
    ...question,
    text: question.text ?? '',
    options: (question.options ?? []).map(option => ({ ...option, label: option.label ?? '' })),
    askWhen: question.askWhen ?? [],
  }));

const present = (questionnaire: CorrespondenceQuestionnaireDocument) => {
  const activeQuestions = presentQuestions(questionnaire.activeQuestions);
  const draftQuestions = presentQuestions(questionnaire.draftQuestions);
  return {
    ...questionnaire,
    _id: questionnaire._id as string,
    activeQuestions,
    draftQuestions,
    hasDraftChanges: JSON.stringify(draftQuestions) !== JSON.stringify(activeQuestions),
  };
};

export type Questionnaire = ReturnType<typeof present>;

export async function getQuestionnaire(_id: string): Promise<Questionnaire> {
  const existing = await CorrespondenceQuestionnaires.findOneAsync({ _id: { $eq: _id } });
  if (!existing) throw correspondenceError('NOT_FOUND', 'That questionnaire was not found.');
  return present(existing);
}

/** Every questionnaire, with the names of the issue categories that use it. */
export async function listQuestionnaires() {
  const [questionnaires, categories] = await Promise.all([
    CorrespondenceQuestionnaires.find({}, { sort: { name: 1 } }).fetchAsync(),
    CorrespondenceIssueCategories.find({}, { sort: { name: 1 } }).fetchAsync(),
  ]);
  return questionnaires.map(questionnaire => ({
    ...present(questionnaire),
    issueCategoryNames: categories
      .filter(category =>
        [...category.questionnaireIds, ...profileIdsOf(category)].includes(
          questionnaire._id as string
        )
      )
      .map(category => category.name),
  }));
}

/**
 * What to ask in a call about issue categories: first the profile questionnaires, about
 * the caller and then the person with the issue, then the issue ones in order. Only those
 * in use. One that several categories have is given once, with all of them; the same
 * profile questionnaire can be asked about both people.
 */
export async function getQuestionnairesToAsk(
  issueCategoryIds: string[],
  { onBehalf }: { onBehalf: boolean }
) {
  const categories = await Promise.all([...new Set(issueCategoryIds)].map(getIssueCategory));
  const pick = (idsOf: (category: (typeof categories)[number]) => Array<string | undefined>) =>
    [...new Set(categories.flatMap(idsOf))].flatMap(_id =>
      _id
        ? [
            {
              _id,
              issueCategoryIds: categories
                .filter(category => idsOf(category).includes(_id))
                .map(category => category._id as string),
            },
          ]
        : []
    );
  const aboutReporter = onBehalf ? pick(category => [category.personReportingProfileId]) : [];
  const aboutPersonWithIssue = [
    ...pick(category => [
      onBehalf ? category.personWithIssueProfileId : category.ownIssueProfileId,
    ]),
    ...pick(category => category.questionnaireIds),
  ];
  const toAsk = [
    ...aboutReporter.map(item => ({ ...item, isAboutReporter: true })),
    ...aboutPersonWithIssue.map(item => ({ ...item, isAboutReporter: false })),
  ];
  const questionnaires = await CorrespondenceQuestionnaires.find({
    _id: { $in: toAsk.map(item => item._id) },
    isActive: true,
  }).fetchAsync();
  return toAsk.flatMap(item => {
    const questionnaire = questionnaires.find(({ _id }) => _id === item._id);
    if (!questionnaire?.activeQuestions.length) return [];
    return [
      {
        ...item,
        type: questionnaire.type,
        name: questionnaire.name,
        questions: presentQuestions(questionnaire.activeQuestions),
      },
    ];
  });
}

/** The questionnaires that can be asked now, to pick from. */
export async function listQuestionnaireOptions() {
  const questionnaires = await CorrespondenceQuestionnaires.find(
    { isActive: true, 'activeQuestions.0': { $exists: true } },
    { sort: { name: 1 } }
  ).fetchAsync();
  return questionnaires.map(({ _id, name }) => ({ _id: _id as string, name }));
}

/**
 * The active questions of questionnaires, in the order given. Leaves out those
 * that were deleted or have none, but not those made inactive.
 */
export async function getActiveQuestions(ids: string[]) {
  const questionnaires = await CorrespondenceQuestionnaires.find({
    _id: { $in: ids },
  }).fetchAsync();
  return ids.flatMap(_id => {
    const questionnaire = questionnaires.find(item => item._id === _id);
    return questionnaire?.activeQuestions.length
      ? [
          {
            _id,
            name: questionnaire.name,
            questions: presentQuestions(questionnaire.activeQuestions),
          },
        ]
      : [];
  });
}

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  values: Record<string, unknown>,
  existing?: Record<string, unknown>
) =>
  auditSetup(EntityType.CORRESPONDENCE_QUESTIONNAIRE, _id, operationType, user, values, existing);

const clean = (values: QuestionnaireValues) => ({
  name: requireText(values.name, 'The name'),
  description: boundedText(values.description, 'The description', 1000),
  isActive: !!values.isActive,
});

/** Creates the questionnaire, with no active or draft questions yet. Its type can't be changed later. */
export async function createQuestionnaire(
  values: QuestionnaireValues & { type: string },
  user: ActingUser
) {
  const type = values.type as QuestionnaireTypeValue;
  if (!QUESTIONNAIRE_TYPES.includes(type)) {
    throw correspondenceError('BAD_USER_INPUT', 'That type of questionnaire is not known.');
  }
  const doc = { ...clean(values), type };
  return runInTransaction(async () => {
    await assertUniqueName(CorrespondenceQuestionnaires, doc.name, 'a questionnaire');
    const now = new Date();
    const _id = await CorrespondenceQuestionnaires.insertAsync({
      ...doc,
      activeQuestions: [],
      draftQuestions: [],
      draftRevision: 1,
      createdAt: now,
      createdBy: user._id,
      updatedAt: now,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, doc);
    return getQuestionnaire(_id);
  });
}

/** Changes its name, description and whether it is in use, not its questions. */
export async function updateQuestionnaire(
  _id: string,
  values: QuestionnaireValues,
  user: ActingUser
) {
  const { description, ...doc } = clean(values);
  return runInTransaction(async () => {
    const { name, description: oldDescription, isActive } = await getQuestionnaire(_id);
    await assertUniqueName(CorrespondenceQuestionnaires, doc.name, 'a questionnaire', _id);
    const changes = { ...doc, updatedAt: new Date(), updatedBy: user._id };
    await CorrespondenceQuestionnaires.updateAsync(
      { _id },
      description
        ? { $set: { ...changes, description } }
        : { $set: changes, $unset: { description: '' } }
    );
    await audit(
      _id,
      OperationType.UPDATE,
      user,
      { ...doc, description: description ?? '' },
      { name, description: oldDescription, isActive }
    );
    return getQuestionnaire(_id);
  });
}

/** Deletes a questionnaire no issue category uses. */
export async function removeQuestionnaire(_id: string, user: ActingUser): Promise<true> {
  return runInTransaction(async () => {
    const { name } = await getQuestionnaire(_id);
    const category = await CorrespondenceIssueCategories.findOneAsync({
      $or: [
        { questionnaireIds: _id },
        { ownIssueProfileId: _id },
        { personWithIssueProfileId: _id },
        { personReportingProfileId: _id },
      ],
    });
    if (category) {
      throw correspondenceError(
        'CONFLICT',
        `${name} is used by the issue category ${category.name}. Remove it there first, or make it inactive.`
      );
    }
    await CorrespondenceQuestionnaires.removeAsync({ _id });
    await audit(_id, OperationType.DELETE, user, { name });
    return true as const;
  });
}

const changedByOthers = () =>
  correspondenceError(
    'CONFLICT',
    'The draft was changed by someone else. Reload it and try again.'
  );

/** Changes the questions, refused if the draft was saved since the caller last saw it. */
async function changeQuestions(
  _id: string,
  revision: number,
  changes: Partial<CorrespondenceQuestionnaireDocument>,
  user: ActingUser
) {
  const updated = await CorrespondenceQuestionnaires.updateAsync(
    { _id, draftRevision: revision },
    { $set: { ...changes, updatedAt: new Date(), updatedBy: user._id } }
  );
  if (!updated) throw changedByOthers();
}

function cleanQuestions(input: QuestionInput[]): FlowQuestion[] {
  const questions = input.map((question): FlowQuestion => {
    return {
      _id: question._id,
      text: boundedText(question.text, 'A question', MAX_QUESTION_LENGTH) ?? '',
      helpText: boundedText(question.helpText, 'The help text', MAX_QUESTION_HELP_LENGTH),
      type: question.type as FlowQuestion['type'],
      isRequired: !!question.isRequired,
      options: hasOptions(question.type)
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
export async function saveQuestionnaireDraft(
  { _id, questions: input, revision }: { _id: string; questions: QuestionInput[]; revision: number },
  user: ActingUser
): Promise<Questionnaire> {
  const questions = cleanQuestions(input);
  return runInTransaction(async () => {
    await getQuestionnaire(_id);
    await changeQuestions(
      _id,
      revision,
      {
        draftQuestions: questions as CorrespondenceQuestionDocument[],
        draftRevision: revision + 1,
      },
      user
    );
    await audit(_id, OperationType.UPDATE, user, { draftQuestionCount: questions.length });
    return getQuestionnaire(_id);
  });
}

/**
 * Copies the draft over the active questions, for every issue category that
 * uses them. The draft stays as it is, for the next changes.
 */
export async function activateQuestionnaireDraft(
  { _id, revision }: { _id: string; revision: number },
  user: ActingUser
): Promise<Questionnaire> {
  return runInTransaction(async () => {
    const { draftQuestions, draftRevision } = await getQuestionnaire(_id);
    if (draftRevision !== revision) throw changedByOthers();
    const [problem] = validateQuestions(draftQuestions);
    if (problem) {
      throw correspondenceError('BAD_USER_INPUT', `The draft isn't finished: ${problem.message}`);
    }
    await changeQuestions(
      _id,
      revision,
      { activeQuestions: draftQuestions as CorrespondenceQuestionDocument[] },
      user
    );
    // All of them, as this is the only record left once they are replaced.
    await audit(_id, OperationType.UPDATE, user, { activeQuestions: draftQuestions });
    return getQuestionnaire(_id);
  });
}
