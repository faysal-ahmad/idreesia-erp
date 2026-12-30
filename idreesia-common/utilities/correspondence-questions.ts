import {
  MAX_QUESTION_DEPTH,
  MAX_QUESTION_OPTIONS,
  MAX_QUESTIONS,
  QUESTION_TYPES,
  QuestionType,
  YesNoAnswer,
  YesNoAnswerNames,
  type QuestionTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';

/*
 * The rules of the questions of a questionnaire, shared by the server,
 * the designer and the form agents answer, so that they always agree.
 *
 * Questions are one list. A follow-up names the question it is under
 * (`parentId`) and the answers it is asked for (`askWhen`). Among the
 * questions under the same one, they are asked in the order of the list.
 */

export interface QuestionOption {
  _id: string;
  label: string;
}

export interface FlowQuestion {
  _id: string;
  text: string;
  helpText?: string | null;
  type: QuestionTypeValue;
  isRequired: boolean;
  /** Only for "Choose one" and "Choose multiple". */
  options: QuestionOption[];
  parentId?: string | null;
  /** The answers of the parent it is asked for: option ids, or yes / no. */
  askWhen: string[];
}

/**
 * By question id: yes / no, an option's id, several options' ids (see
 * `choicesToAnswer`), the text, or a duration as text.
 */
export type QuestionAnswers = Record<string, string | undefined>;

export const DURATION_UNITS = ['year', 'month', 'day'] as const;
export type Duration = Partial<Record<(typeof DURATION_UNITS)[number], number | null>>;

/** A duration as it is answered and shown, e.g. "1 year, 6 months"; empty for none. */
export const durationToText = (duration: Duration): string =>
  DURATION_UNITS.flatMap(unit => {
    const count = duration[unit];
    return count ? [`${count} ${unit}${count === 1 ? '' : 's'}`] : [];
  }).join(', ');

export const textToDuration = (text?: string): Duration =>
  Object.fromEntries(
    DURATION_UNITS.flatMap(unit => {
      const count = text?.match(new RegExp(`(\\d+) ${unit}`))?.[1];
      return count ? [[unit, Number(count)]] : [];
    })
  );

/** Whether questions of this type list their own options. */
export const hasOptions = (type: string) =>
  type === QuestionType.CHOICE || type === QuestionType.MULTIPLE_CHOICE;

/** Follow-ups depend on the answer picked, so there must be answers to pick from. */
export const canHaveFollowUps = (question: FlowQuestion) =>
  question.type === QuestionType.YES_NO || hasOptions(question.type);

/** The answers to pick from; none for text and durations. */
export const answerChoices = (question: FlowQuestion): QuestionOption[] => {
  if (question.type === QuestionType.YES_NO) {
    return [YesNoAnswer.YES, YesNoAnswer.NO].map(value => ({
      _id: value,
      label: YesNoAnswerNames[value],
    }));
  }
  return hasOptions(question.type) ? question.options : [];
};

/** The options picked for a "Choose multiple" question as its answer; undefined for none. */
export const choicesToAnswer = (choiceIds: string[]): string | undefined =>
  choiceIds.join(',') || undefined;

/** The ids of the choices picked: at most one, except for "Choose multiple". */
export const answerToChoices = (question: FlowQuestion, answer?: string): string[] => {
  if (!answer) return [];
  return question.type === QuestionType.MULTIPLE_CHOICE ? answer.split(',') : [answer];
};

export const childrenOf = (questions: FlowQuestion[], parentId: string | null) =>
  questions.filter(question => (question.parentId ?? null) === parentId);

/** The questions under one, at every level. */
export const descendantsOf = (questions: FlowQuestion[], _id: string): FlowQuestion[] =>
  childrenOf(questions, _id).flatMap(child => [child, ...descendantsOf(questions, child._id)]);

/** The questions to ask given the answers so far, in the order to ask them. */
export const visibleQuestions = (
  questions: FlowQuestion[],
  answers: QuestionAnswers
): FlowQuestion[] => {
  const visit = (parent: FlowQuestion | null): FlowQuestion[] => {
    const picked = parent ? answerToChoices(parent, answers[parent._id]) : [];
    return childrenOf(questions, parent?._id ?? null)
      .filter(question => !parent || picked.some(answer => question.askWhen.includes(answer)))
      .flatMap(question => [question, ...visit(question)]);
  };
  return visit(null);
};

/** The required questions being asked that have no answer yet. */
export const missingRequired = (questions: FlowQuestion[], answers: QuestionAnswers) =>
  visibleQuestions(questions, answers).filter(
    question => question.isRequired && !answers[question._id]?.trim()
  );

/**
 * Text as it was typed, for use in a message. Messages are Markdown, of which only
 * bold and italics are used, so nothing else has a meaning to take away.
 */
export const escapeMarkdown = (text: string) => text.replace(/[\\*_]/g, '\\$&');

const toBold = (text: string) =>
  text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => `**${escapeMarkdown(line)}**`)
    .join('\n');

/**
 * The answers as the Markdown of a message: each question in bold with its answer
 * below, and several choices on a line each.
 */
export const answersToMessage = (questions: FlowQuestion[], answers: QuestionAnswers): string =>
  visibleQuestions(questions, answers)
    .flatMap(question => {
      const value = answers[question._id]?.trim();
      if (!value) return [];
      const picked = answerToChoices(question, value);
      const answer = canHaveFollowUps(question)
        ? answerChoices(question)
            .filter(choice => picked.includes(choice._id))
            .map(choice => choice.label)
            .join('\n')
        : value;
      return answer ? [`${toBold(question.text)}\n${escapeMarkdown(answer)}`] : [];
    })
    .join('\n\n');

/** An answer as it is kept, with the type its question had. */
export interface FilledAnswer {
  questionId: string;
  type: string;
  value: string;
}

/** The answers to keep: those to the questions that were asked. */
export const answersToKeep = (
  questions: FlowQuestion[],
  answers: QuestionAnswers
): FilledAnswer[] =>
  visibleQuestions(questions, answers).flatMap(({ _id, type }) => {
    const value = answers[_id]?.trim();
    return value ? [{ questionId: _id, type, value }] : [];
  });

/**
 * Kept answers, to start from when the questions are asked again. The questions may have
 * changed since, so only the answers that still fit them are given.
 */
export const fitAnswers = (questions: FlowQuestion[], kept: FilledAnswer[]): QuestionAnswers => {
  const fitting: QuestionAnswers = Object.fromEntries(
    questions.flatMap(question => {
      const answer = kept.find(item => item.questionId === question._id);
      if (!answer || answer.type !== question.type) return [];
      if (!canHaveFollowUps(question)) return [[question._id, answer.value]];
      const offered = answerChoices(question).map(choice => choice._id);
      const picked = answerToChoices(question, answer.value).filter(id => offered.includes(id));
      return picked.length ? [[question._id, choicesToAnswer(picked)]] : [];
    })
  );
  // Without the follow-ups of answers that are gone.
  return Object.fromEntries(
    visibleQuestions(questions, fitting)
      .filter(question => fitting[question._id])
      .map(question => [question._id, fitting[question._id]])
  );
};

/**
 * What makes a list of questions unusable, even as a draft; null if nothing
 * does. The designer never makes such a list.
 */
export const structureProblem = (questions: FlowQuestion[]): string | null => {
  if (questions.length > MAX_QUESTIONS) return `There can be at most ${MAX_QUESTIONS} questions.`;
  const byId = new Map(questions.map(question => [question._id, question]));
  if (byId.size !== questions.length || byId.has('')) return 'Two questions have the same id.';

  for (const question of questions) {
    if (!QUESTION_TYPES.includes(question.type)) return 'A question has an unknown type.';
    if (question.options.length > MAX_QUESTION_OPTIONS) {
      return `A question can have at most ${MAX_QUESTION_OPTIONS} options.`;
    }
    const optionIds = new Set(question.options.map(option => option._id));
    if (optionIds.size !== question.options.length || optionIds.has('')) {
      return 'Two options of a question have the same id.';
    }

    let depth = 1;
    let parentId = question.parentId;
    while (parentId) {
      const parent = byId.get(parentId);
      if (!parent) return 'A follow-up is under a question that is not there.';
      depth += 1;
      // Also ends the search when questions are under each other.
      if (depth > MAX_QUESTION_DEPTH) {
        return `Follow-ups can be at most ${MAX_QUESTION_DEPTH} levels deep.`;
      }
      parentId = parent.parentId;
    }
  }
  return null;
};

export interface QuestionProblem {
  questionId: string;
  message: string;
}

/** What still needs finishing before the questions can be made active. */
export const validateQuestions = (questions: FlowQuestion[]): QuestionProblem[] => {
  const byId = new Map(questions.map(question => [question._id, question]));
  return questions.flatMap(question => {
    const messages: string[] = [];
    if (!question.text.trim()) messages.push('Enter the question.');

    if (hasOptions(question.type)) {
      const labels = question.options.map(option => option.label.trim().toLowerCase());
      if (labels.length < 2) messages.push('Add at least two options.');
      if (labels.some(label => !label)) messages.push('Name every option.');
      const named = labels.filter(Boolean);
      if (new Set(named).size !== named.length) messages.push('Two options have the same name.');
    }

    const parent = question.parentId ? byId.get(question.parentId) : undefined;
    if (parent) {
      const choices = answerChoices(parent).map(choice => choice._id);
      if (!canHaveFollowUps(parent)) {
        messages.push('Only Yes/No, Choose one and Choose multiple questions can have follow-ups.');
      } else if (!question.askWhen.length) {
        messages.push('Pick the answers it is asked for.');
      } else if (question.askWhen.some(answer => !choices.includes(answer))) {
        messages.push('It is asked for an answer that is no longer there.');
      }
    }
    return messages.map(message => ({ questionId: question._id, message }));
  });
};
