import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Space, Table } from 'antd';

import type { CorrespondencePersonConversationsQuery } from 'meteor/idreesia-common/types/client-operations';
import useListScrollY from '/imports/ui/modules/security/security-server/common/use-list-scroll-y';

import {
  CallerFollowedUpTag,
  ConversationPerson,
  formatDate,
  formatDateTime,
  issueCategoryNames,
  StateTag,
} from '../conversations/display';
import { CORRESPONDENCE_PERSON_CONVERSATIONS } from '../conversations/gql';
import { default as paths } from '../submodule-paths';

type ConversationRow = NonNullable<
  CorrespondencePersonConversationsQuery['correspondencePersonConversations']
>[number];

interface Props {
  personId: string;
  listSearch: string;
}

/** The conversations about a person's issues and those they reported, latest activity first. */
const PersonConversations = ({ personId, listSearch }: Props) => {
  const { containerRef, scrollY } = useListScrollY();
  const { data, loading, error } = useQuery(CORRESPONDENCE_PERSON_CONVERSATIONS, {
    variables: { personId },
    fetchPolicy: 'cache-and-network',
  });

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: ConversationRow) => (
        <Link
          to={{
            pathname: paths.conversationPath(record._id),
            state: { personId, listSearch },
          }}
        >
          {record.conversationNumber}
        </Link>
      ),
    },
    {
      title: 'Person with the Issue',
      key: 'person',
      render: (_t: unknown, record: ConversationRow) => (
        <ConversationPerson conversation={record} currentPersonId={personId} />
      ),
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: ConversationRow) => (
        <Space size={[4, 4]} wrap>
          <span dir="auto">{issueCategoryNames(record)}</span>
          <CallerFollowedUpTag at={record.callerFollowedUpAt} />
        </Space>
      ),
    },
    {
      title: 'State',
      key: 'state',
      width: 190,
      render: (_t: unknown, record: ConversationRow) => <StateTag value={record.state} />,
    },
    {
      title: 'Started',
      key: 'startedAt',
      width: 130,
      render: (_t: unknown, record: ConversationRow) => formatDate(record.startedAt),
    },
    {
      title: 'Last Activity',
      key: 'lastActivityAt',
      width: 190,
      render: (_t: unknown, record: ConversationRow) => formatDateTime(record.lastActivityAt),
    },
  ];

  return (
    <div className="list-container" ref={containerRef}>
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Table
        className="list-table"
        rowKey="_id"
        loading={loading && !data}
        dataSource={data?.correspondencePersonConversations ?? []}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ y: scrollY }}
        locale={{ emptyText: 'No conversations' }}
      />
    </div>
  );
};

export default PersonConversations;
