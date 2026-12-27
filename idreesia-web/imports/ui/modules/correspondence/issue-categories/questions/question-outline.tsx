import React from 'react';
import { WarningOutlined } from '@ant-design/icons';
import { Empty, Tag, Tree } from 'antd';
import type { DataNode } from 'antd/es/tree';

import { QuestionTypeNames } from 'meteor/idreesia-common/constants/correspondence';
import {
  answerChoices,
  childrenOf,
  type FlowQuestion,
  type QuestionProblem,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

interface Props {
  questions: FlowQuestion[];
  problems?: QuestionProblem[];
  selectedId?: string | null;
  /** Left out when the questions can only be read. */
  onSelect?: (questionId: string) => void;
}

const whenLabel = (question: FlowQuestion, parent: FlowQuestion) => {
  const labels = answerChoices(parent)
    .filter(choice => question.askWhen.includes(choice._id))
    .map(choice => choice.label || '…');
  return labels.length ? `If ${labels.join(' or ')}` : 'If …';
};

/** The questions in the order they are asked, with follow-ups under theirs. */
const QuestionOutline = ({ questions, problems = [], selectedId, onSelect }: Props) => {
  if (!questions.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No questions" />;
  }

  const toNodes = (parent: FlowQuestion | null, prefix: string): DataNode[] =>
    childrenOf(questions, parent?._id ?? null).map((question, index) => {
      const number = `${prefix}${index + 1}`;
      const problem = problems.find(item => item.questionId === question._id);
      return {
        key: question._id,
        title: (
          <span className="correspondence-outline-item">
            {parent ? <Tag color="blue">{whenLabel(question, parent)}</Tag> : null}
            <span>{number}.</span>{' '}
            <bdi>{question.text || <em>New question</em>}</bdi>
            {question.isRequired ? <span className="correspondence-required"> *</span> : null}
            <span className="correspondence-past-meta">
              {' '}
              {QuestionTypeNames[question.type]}
              {question.options.length ? (
                <>
                  : <bdi>{question.options.map(option => option.label || '…').join(', ')}</bdi>
                </>
              ) : null}
            </span>
            {problem ? (
              <WarningOutlined
                className="correspondence-outline-problem"
                title={problem.message}
              />
            ) : null}
            {!onSelect && question.helpText ? (
              <div dir="auto" className="correspondence-past-meta">
                {question.helpText}
              </div>
            ) : null}
          </span>
        ),
        children: toNodes(question, `${number}.`),
      };
    });

  return (
    <Tree
      blockNode
      showLine
      // Remounted when questions come or go, so that new follow-ups show.
      key={questions.length}
      defaultExpandAll
      selectedKeys={selectedId ? [selectedId] : []}
      selectable={!!onSelect}
      onSelect={(_keys, { node }) => onSelect?.(String(node.key))}
      treeData={toNodes(null, '')}
    />
  );
};

export default QuestionOutline;
