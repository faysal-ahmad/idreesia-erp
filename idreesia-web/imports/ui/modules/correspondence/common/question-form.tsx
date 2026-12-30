import React from 'react';
import { Checkbox, Input, InputNumber, Radio, Select, Space } from 'antd';

import {
  MAX_DURATION_VALUE,
  MAX_QUESTION_ANSWER_LENGTH,
  QuestionType,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  answerChoices,
  answerToChoices,
  choicesToAnswer,
  DURATION_UNITS,
  durationToText,
  missingRequired,
  textToDuration,
  visibleQuestions,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { scriptClass } from '../conversations/display';

interface Props {
  questions: FlowQuestion[];
  answers: QuestionAnswers;
  onChange: (answers: QuestionAnswers) => void;
  /** Point out the required questions without an answer. */
  showMissing: boolean;
  /** Tells apart questions asked twice on a page, about two people. */
  idPrefix?: string;
}

/** With more options than this, a list is easier than buttons. */
const MAX_BUTTONS = 6;

interface AnswerInputProps {
  question: FlowQuestion;
  value?: string;
  isMissing: boolean;
  onChange: (value: string | undefined) => void;
}

const AnswerInput = ({ question, value, isMissing, onChange }: AnswerInputProps) => {
  const label = question.text || 'Answer';
  const status = isMissing ? 'error' : undefined;
  if (question.type === QuestionType.TEXT) {
    return (
      <Input.TextArea
        aria-label={label}
        dir="auto"
        className={scriptClass(value)}
        value={value ?? ''}
        status={status}
        onChange={event => onChange(event.target.value)}
        autoSize={{ minRows: 1, maxRows: 8 }}
        maxLength={MAX_QUESTION_ANSWER_LENGTH}
      />
    );
  }
  if (question.type === QuestionType.DURATION) {
    const duration = textToDuration(value);
    return (
      <Space wrap role="group" aria-label={label}>
        {DURATION_UNITS.map(unit => (
          <InputNumber
            key={unit}
            aria-label={`${unit}s`}
            suffix={`${unit}s`}
            style={{ width: 140 }}
            min={0}
            max={MAX_DURATION_VALUE}
            precision={0}
            value={duration[unit] ?? null}
            status={status}
            onChange={count =>
              onChange(durationToText({ ...duration, [unit]: count }) || undefined)
            }
          />
        ))}
      </Space>
    );
  }
  const options = answerChoices(question).map(choice => ({
    value: choice._id,
    label: choice.label,
  }));
  if (question.type === QuestionType.MULTIPLE_CHOICE) {
    const picked = answerToChoices(question, value);
    const handlePicked = (choiceIds: string[]) => onChange(choicesToAnswer(choiceIds));
    return options.length <= MAX_BUTTONS ? (
      <Checkbox.Group
        role="group"
        aria-label={label}
        value={picked}
        options={options}
        onChange={handlePicked}
      />
    ) : (
      <Select
        mode="multiple"
        aria-label={label}
        allowClear
        optionFilterProp="label"
        style={{ width: '100%' }}
        value={picked}
        status={status}
        options={options}
        onChange={handlePicked}
      />
    );
  }
  if (options.length <= MAX_BUTTONS) {
    return (
      <Radio.Group
        aria-label={label}
        value={value}
        options={options}
        onChange={event => onChange(event.target.value as string)}
      />
    );
  }
  return (
    <Select
      aria-label={label}
      showSearch
      allowClear
      optionFilterProp="label"
      style={{ width: '100%' }}
      value={value}
      status={status}
      options={options}
      onChange={next => onChange(next)}
    />
  );
};

/**
 * The questions of a questionnaire, asked according to the answers. Only
 * the answers to questions still being asked are kept.
 */
const QuestionForm = ({ questions, answers, onChange, showMissing, idPrefix = '' }: Props) => {
  const missing = new Set(
    showMissing ? missingRequired(questions, answers).map(question => question._id) : []
  );

  const handleAnswer = (questionId: string, value: string | undefined) => {
    const next = { ...answers, [questionId]: value };
    onChange(
      Object.fromEntries(
        visibleQuestions(questions, next).map(question => [question._id, next[question._id]])
      )
    );
  };

  return (
    <div className="correspondence-questions">
      {visibleQuestions(questions, answers).map(question => {
        const isMissing = missing.has(question._id);
        return (
          <div
            key={question._id}
            id={`question-${idPrefix}${question._id}`}
            className={`correspondence-question ${
              question.parentId ? 'correspondence-question-follow-up' : ''
            }`}
          >
            <div
              dir="auto"
              className={`correspondence-question-text ${scriptClass(question.text)}`}
            >
              {question.text}
              {question.isRequired ? <span className="correspondence-required"> *</span> : null}
            </div>
            {question.helpText ? (
              <div
                dir="auto"
                className={`correspondence-question-help ${scriptClass(question.helpText)}`}
              >
                {question.helpText}
              </div>
            ) : null}
            <AnswerInput
              question={question}
              value={answers[question._id]}
              isMissing={isMissing}
              onChange={value => handleAnswer(question._id, value)}
            />
            {isMissing ? (
              <div className="correspondence-question-missing">Please answer this question.</div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

export default QuestionForm;
