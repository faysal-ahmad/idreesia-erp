import React from 'react';
import { Segmented, Select } from 'antd';

import {
  formatDate,
  formatDateTime,
  MessageText,
  scriptClass,
  timeAgo,
} from '../conversations/display';
import QuestionForm from './question-form';
import type { AnswerMode, FilledItem } from './use-filled-questionnaires';

interface Props {
  item: FilledItem;
  title?: string;
  /** Point out the required questions without an answer. */
  showMissing: boolean;
}

const MODES: Array<{ value: AnswerMode; label: string }> = [
  { value: 'earlier', label: 'Use Earlier Answers' },
  { value: 'edit', label: 'Edit Earlier Answers' },
  { value: 'ask', label: 'Ask Again' },
];

/** One questionnaire to fill in, with what the person answered before. */
const QuestionnaireSection = ({ item, title = item.name, showMissing }: Props) => {
  const { earlier, earlierOnes, mode } = item;
  return (
    <section className="correspondence-questionnaire">
      <h3 dir="auto" className={scriptClass(title)}>
        {title}
      </h3>
      {earlier ? (
        <div className="correspondence-earlier-answers">
          {earlierOnes.length > 1 ? (
            <Select
              aria-label={`Earlier answers to ${item.name}`}
              size="small"
              popupMatchSelectWidth={false}
              value={earlier._id}
              onChange={item.setEarlier}
              options={earlierOnes.map(({ _id, answeredAt }) => ({
                value: _id,
                label: `Answered on ${formatDateTime(answeredAt)} (${timeAgo(answeredAt)})`,
              }))}
            />
          ) : (
            <span className="correspondence-meta">
              Answered on {formatDate(earlier.answeredAt)} ({timeAgo(earlier.answeredAt)})
            </span>
          )}
          <Segmented size="small" value={mode} onChange={item.setMode} options={MODES} />
        </div>
      ) : null}
      {mode === 'earlier' && earlier ? (
        <MessageText text={earlier.text} />
      ) : (
        <QuestionForm
          questions={item.questions}
          answers={item.answers}
          onChange={item.setAnswers}
          showMissing={showMissing}
          idPrefix={item.key}
        />
      )}
    </section>
  );
};

/** Scrolls to the first required question without an answer. False if there are none. */
export const showFirstMissing = (items: FilledItem[]) => {
  const item = items.find(({ missing }) => missing.length);
  if (!item) return false;
  document
    .getElementById(`question-${item.key}${item.missing[0]._id}`)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  return true;
};

export default QuestionnaireSection;
