import React from 'react';
import { Random } from 'meteor/random';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DeleteOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { Alert, Button, Checkbox, Form, Input, Popconfirm, Radio, Space, Switch } from 'antd';

import {
  MAX_QUESTION_DEPTH,
  MAX_QUESTION_HELP_LENGTH,
  MAX_QUESTION_LENGTH,
  MAX_QUESTION_OPTION_LENGTH,
  MAX_QUESTION_OPTIONS,
  MAX_QUESTIONS,
  QUESTION_TYPES,
  QuestionType,
  QuestionTypeNames,
  type QuestionTypeValue,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  answerChoices,
  canHaveFollowUps,
  childrenOf,
  descendantsOf,
  hasOptions,
  type FlowQuestion,
  type QuestionProblem,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { scriptClass } from '../conversations/display';
import { moveQuestion, neighbourOf, newQuestion, removeQuestion } from './edit-questions';

interface Props {
  question: FlowQuestion;
  questions: FlowQuestion[];
  problems: QuestionProblem[];
  onChange: (questions: FlowQuestion[]) => void;
  onSelect: (questionId: string | null) => void;
}

const formItemLayout = {
  labelCol: { span: 5 },
  wrapperCol: { span: 19 },
};

const depthOf = (questions: FlowQuestion[], question: FlowQuestion): number => {
  const parent = questions.find(item => item._id === question.parentId);
  return parent ? depthOf(questions, parent) + 1 : 1;
};

/** Edits the question selected in the outline. */
const QuestionEditor = ({ question, questions, problems, onChange, onSelect }: Props) => {
  const parent = questions.find(item => item._id === question.parentId);
  const followUps = childrenOf(questions, question._id);
  const underCount = descendantsOf(questions, question._id).length;
  const ownProblems = problems.filter(problem => problem.questionId === question._id);
  const canHaveFollowUp =
    canHaveFollowUps(question) &&
    questions.length < MAX_QUESTIONS &&
    depthOf(questions, question) < MAX_QUESTION_DEPTH;

  const update = (changes: Partial<FlowQuestion>) =>
    onChange(
      questions.map(item => (item._id === question._id ? { ...item, ...changes } : item))
    );
  const isNeeded = (optionId: string) =>
    followUps.some(followUp => followUp.askWhen.includes(optionId));

  // Follow-ups are asked for the answers there are, which stay the same only
  // between "Choose one" and "Choose multiple".
  const canChangeTo = (type: QuestionTypeValue) =>
    !followUps.length || (hasOptions(question.type) && hasOptions(type));

  const handleType = (type: QuestionTypeValue) => {
    if (!hasOptions(type)) {
      update({ type, options: [] });
    } else if (hasOptions(question.type)) {
      update({ type });
    } else {
      update({
        type,
        options: [
          { _id: Random.id(), label: '' },
          { _id: Random.id(), label: '' },
        ],
      });
    }
  };

  const typeLockedText = hasOptions(question.type)
    ? 'While it has follow-ups, it can only be Choose one or Choose multiple.'
    : "Can't be changed while it has follow-ups.";

  const handleFollowUp = () => {
    const followUp = newQuestion(question);
    onChange([...questions, followUp]);
    onSelect(followUp._id);
  };

  return (
    <Form layout="horizontal" style={{ width: '100%' }}>
      {ownProblems.length ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={ownProblems.map(problem => problem.message).join(' ')}
        />
      ) : null}
      <Form.Item label="Question" {...formItemLayout}>
        <Input.TextArea
          aria-label="Question"
          dir="auto"
          className={scriptClass(question.text)}
          value={question.text}
          maxLength={MAX_QUESTION_LENGTH}
          autoSize={{ minRows: 1, maxRows: 5 }}
          onChange={event => update({ text: event.target.value })}
        />
      </Form.Item>
      <Form.Item label="Help" extra="Shown to the agent below the question." {...formItemLayout}>
        <Input.TextArea
          aria-label="Help"
          dir="auto"
          className={scriptClass(question.helpText)}
          value={question.helpText ?? ''}
          maxLength={MAX_QUESTION_HELP_LENGTH}
          autoSize={{ minRows: 1, maxRows: 5 }}
          onChange={event => update({ helpText: event.target.value })}
        />
      </Form.Item>
      <Form.Item
        label="Type"
        extra={followUps.length ? typeLockedText : undefined}
        {...formItemLayout}
      >
        <Radio.Group
          value={question.type}
          options={QUESTION_TYPES.map(type => ({
            value: type,
            label: QuestionTypeNames[type],
            disabled: !canChangeTo(type),
          }))}
          onChange={event => handleType(event.target.value as QuestionTypeValue)}
        />
      </Form.Item>
      {hasOptions(question.type) ? (
        <Form.Item label="Options" {...formItemLayout}>
          <Space orientation="vertical" size={8} style={{ width: '100%' }}>
            {question.options.map((option, index) => (
              <Space.Compact key={option._id} style={{ width: '100%' }}>
                <Input
                  aria-label={`Option ${index + 1}`}
                  dir="auto"
                  value={option.label}
                  maxLength={MAX_QUESTION_OPTION_LENGTH}
                  onChange={event =>
                    update({
                      options: question.options.map(item =>
                        item._id === option._id ? { ...item, label: event.target.value } : item
                      ),
                    })
                  }
                />
                <Button
                  icon={<DeleteOutlined />}
                  disabled={isNeeded(option._id)}
                  title={
                    isNeeded(option._id) ? 'A follow-up is asked for this option' : 'Remove option'
                  }
                  onClick={() =>
                    update({ options: question.options.filter(item => item._id !== option._id) })
                  }
                />
              </Space.Compact>
            ))}
            <Button
              type="dashed"
              icon={<PlusOutlined />}
              disabled={question.options.length >= MAX_QUESTION_OPTIONS}
              onClick={() =>
                update({ options: [...question.options, { _id: Random.id(), label: '' }] })
              }
            >
              Add Option
            </Button>
          </Space>
        </Form.Item>
      ) : null}
      <Form.Item
        label="Required"
        extra="A call can't be saved until it is answered."
        {...formItemLayout}
      >
        <Switch
          aria-label="Required"
          checked={question.isRequired}
          onChange={isRequired => update({ isRequired })}
        />
      </Form.Item>
      {parent ? (
        <Form.Item
          label="Ask when"
          extra={
            <>
              the answer to “<bdi>{parent.text || 'New question'}</bdi>” {parent.type === QuestionType.MULTIPLE_CHOICE ? 'includes any' : 'is one'} of these
            </>
          }
          {...formItemLayout}
        >
          <Checkbox.Group
            value={question.askWhen}
            options={answerChoices(parent).map(choice => ({
              value: choice._id,
              label: choice.label || '…',
            }))}
            onChange={values => update({ askWhen: values.map(String) })}
          />
        </Form.Item>
      ) : null}
      <Space wrap>
        <Button
          icon={<PlusOutlined />}
          disabled={!canHaveFollowUp}
          title={
            canHaveFollowUps(question)
              ? undefined
              : 'Only Yes/No, Choose one and Choose multiple questions can have follow-ups'
          }
          onClick={handleFollowUp}
        >
          Add Follow-up
        </Button>
        <Button
          icon={<ArrowUpOutlined />}
          title="Move up"
          disabled={!neighbourOf(questions, question, -1)}
          onClick={() => onChange(moveQuestion(questions, question, -1))}
        />
        <Button
          icon={<ArrowDownOutlined />}
          title="Move down"
          disabled={!neighbourOf(questions, question, 1)}
          onClick={() => onChange(moveQuestion(questions, question, 1))}
        />
        <Popconfirm
          title={
            underCount
              ? `Delete this question and the ${underCount} under it?`
              : 'Are you sure you want to delete this question?'
          }
          okText="Yes"
          cancelText="No"
          onConfirm={() => {
            onChange(removeQuestion(questions, question._id));
            onSelect(question.parentId ?? null);
          }}
        >
          <Button icon={<DeleteOutlined />} title="Delete question" />
        </Popconfirm>
      </Space>
    </Form>
  );
};

export default QuestionEditor;
