import { useState } from 'react';
import { useQuery } from '@apollo/client/react';

import type { CorrespondenceFilledQuestionnairesQuery } from 'meteor/idreesia-common/types/client-operations';
import {
  answersToKeep,
  answersToMessage,
  fitAnswers,
  missingRequired,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { CORRESPONDENCE_FILLED_QUESTIONNAIRES } from './gql';

export type EarlierAnswers = NonNullable<
  CorrespondenceFilledQuestionnairesQuery['correspondenceFilledQuestionnaires']
>[number];

/** Use earlier answers as they are, start from them, or ask everything again. */
export type AnswerMode = 'earlier' | 'edit' | 'ask';

/** What the user did with a questionnaire so far. */
interface Work {
  mode?: AnswerMode;
  /** Which of the earlier answers; the latest unless picked. */
  earlierId?: string;
  asked?: QuestionAnswers;
  /** By the id of the earlier answers they started from. */
  edited?: Record<string, QuestionAnswers>;
}

interface Questionnaire {
  _id: string;
  name: string;
  questions: FlowQuestion[];
}

export interface QuestionnaireInput {
  questionnaireId: string;
  filledQuestionnaireId?: string;
  text?: string;
  answers?: ReturnType<typeof answersToKeep>;
}

/**
 * Filling in questionnaires about a person, who may have answered them before. Answers
 * that were edited but end up the same count as used again.
 */
const useFilledQuestionnaires = <T extends Questionnaire>(
  personId: string | undefined,
  questionnaires: T[],
  defaultMode: AnswerMode
) => {
  // By questionnaire id. Kept when one is taken off, in case it returns.
  const [work, setWork] = useState<Record<string, Work>>({});
  const { data, loading, error } = useQuery(CORRESPONDENCE_FILLED_QUESTIONNAIRES, {
    skip: !personId,
    variables: { personId: personId ?? '' },
    fetchPolicy: 'network-only',
  });
  const history = data?.correspondenceFilledQuestionnaires ?? [];

  const items = questionnaires.map(questionnaire => {
    const { _id, questions } = questionnaire;
    const own = work[_id] ?? {};
    const change = (changes: Work) =>
      setWork(current => ({ ...current, [_id]: { ...current[_id], ...changes } }));
    const earlierOnes = history.filter(item => item.questionnaireId === _id);
    const earlier = earlierOnes.find(item => item._id === own.earlierId) ?? earlierOnes[0];
    const mode = earlier ? (own.mode ?? defaultMode) : 'ask';

    let answers = own.asked ?? {};
    if (mode === 'edit') {
      answers = own.edited?.[earlier._id] ?? fitAnswers(questions, earlier.answers);
    }
    const text = mode === 'earlier' ? '' : answersToMessage(questions, answers);
    const isReused = mode === 'earlier' || (mode === 'edit' && text === earlier.text);
    let input: QuestionnaireInput | null = null;
    if (isReused) input = { questionnaireId: _id, filledQuestionnaireId: earlier._id };
    else if (text) {
      input = { questionnaireId: _id, text, answers: answersToKeep(questions, answers) };
    }
    return {
      ...questionnaire,
      key: `${personId}-${_id}-`,
      earlierOnes,
      earlier: earlier as EarlierAnswers | undefined,
      mode,
      answers,
      input,
      /** Something was typed that would be lost. */
      isTyped: !isReused && !!text,
      missing: mode === 'earlier' ? [] : missingRequired(questions, answers),
      setMode: (next: AnswerMode) => change({ mode: next }),
      setEarlier: (earlierId: string) => change({ earlierId }),
      setAnswers: (next: QuestionAnswers) =>
        change(
          mode === 'edit' ? { edited: { ...own.edited, [earlier._id]: next } } : { asked: next }
        ),
    };
  });

  return { items, isReady: !loading && !!data, error };
};

export type FilledItem = ReturnType<typeof useFilledQuestionnaires>['items'][number];

export default useFilledQuestionnaires;
