import { Random } from 'meteor/random';

import { QuestionType, YesNoAnswer } from 'meteor/idreesia-common/constants/correspondence';
import {
  childrenOf,
  descendantsOf,
  type FlowQuestion,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

/** A new question at the end of the list, or of the follow-ups of a question. */
export const newQuestion = (parent?: FlowQuestion): FlowQuestion => ({
  _id: Random.id(),
  text: '',
  type: QuestionType.YES_NO,
  isRequired: false,
  options: [],
  ...(parent
    ? {
        parentId: parent._id,
        askWhen: parent.type === QuestionType.YES_NO ? [YesNoAnswer.YES] : [],
      }
    : { askWhen: [] }),
});

/** Removes a question with all of its follow-ups. */
export const removeQuestion = (questions: FlowQuestion[], _id: string) => {
  const removed = new Set([_id, ...descendantsOf(questions, _id).map(item => item._id)]);
  return questions.filter(question => !removed.has(question._id));
};

/**
 * The question next to this one (-1 before, 1 after) under the same parent,
 * which it changes places with when it is moved.
 */
export const neighbourOf = (questions: FlowQuestion[], question: FlowQuestion, step: -1 | 1) => {
  const siblings = childrenOf(questions, question.parentId ?? null);
  return siblings[siblings.findIndex(item => item._id === question._id) + step];
};

export const moveQuestion = (
  questions: FlowQuestion[],
  question: FlowQuestion,
  step: -1 | 1
) => {
  const neighbour = neighbourOf(questions, question, step);
  if (!neighbour) return questions;
  return questions.map(item => {
    if (item._id === question._id) return neighbour;
    return item._id === neighbour._id ? question : item;
  });
};
