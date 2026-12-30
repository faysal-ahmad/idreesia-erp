import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Table } from 'antd';

import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import { CORRESPONDENCE_FILLED_QUESTIONNAIRES } from '../common/gql';
import type { EarlierAnswers } from '../common/use-filled-questionnaires';
import { formatDateTime, MessageText, timeAgo } from '../conversations/display';
import { default as paths } from '../submodule-paths';

const columns = [
  {
    title: 'Questionnaire',
    key: 'questionnaireName',
    render: (_t: unknown, record: EarlierAnswers) => (
      <span dir="auto">{record.questionnaireName}</span>
    ),
  },
  {
    title: 'Answered',
    key: 'answeredAt',
    width: 300,
    render: (_t: unknown, record: EarlierAnswers) =>
      `${formatDateTime(record.answeredAt)} (${timeAgo(record.answeredAt)})`,
  },
  {
    title: 'Recorded By',
    key: 'answeredByName',
    render: (_t: unknown, record: EarlierAnswers) => (
      <span dir="auto">{record.answeredByName}</span>
    ),
  },
  {
    title: 'Conversation',
    key: 'conversationNumber',
    width: 150,
    render: (_t: unknown, record: EarlierAnswers) => (
      <Link to={paths.conversationPath(record.conversationId)}>{record.conversationNumber}</Link>
    ),
  },
];

/** Every questionnaire about a person, each time it was answered. A row opens the answers. */
const PersonQuestionnaires = ({ personId }: { personId: string }) => {
  const { containerRef, scrollY } = useListScrollY();
  const { data, loading, error } = useQuery(CORRESPONDENCE_FILLED_QUESTIONNAIRES, {
    variables: { personId },
    fetchPolicy: 'cache-and-network',
  });

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        loading={loading && !data}
        dataSource={data?.correspondenceFilledQuestionnaires ?? []}
        columns={columns}
        expandable={{ expandedRowRender: record => <MessageText text={record.text} /> }}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No questionnaires have been filled in' }}
      />
    </div>
  );
};

export default PersonQuestionnaires;
