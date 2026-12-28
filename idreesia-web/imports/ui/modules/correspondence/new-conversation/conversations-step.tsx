import React from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Space, Spin, Table } from 'antd';

import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceCustomerConversationsQuery } from 'meteor/idreesia-common/types/client-operations';

import {
  CategoryTags,
  ConversationStatusTag,
  formatDate,
  inboxNames,
} from '../conversations/display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from '../conversations/gql';
import { default as paths } from '../submodule-paths';

type ConversationRow = NonNullable<
  CorrespondenceCustomerConversationsQuery['correspondenceCustomerConversations']
>[number];

interface Props {
  personId: string;
  onNew: () => void;
}

/** The person's conversations: go on with the active one, or start a new one. */
const ConversationsStep = ({ personId, onNew }: Props) => {
  const history = useHistory();
  const { data, loading, error } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId: personId, issueCategoryId: null },
    fetchPolicy: 'network-only',
  });
  const conversations = data?.correspondenceCustomerConversations ?? [];
  const active = conversations.find(item => item.status === ConversationStatus.ACTIVE);

  if (loading && !data) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error.message} />;

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: ConversationRow) => (
        <Link to={paths.conversationPath(record._id)}>{record.conversationNumber}</Link>
      ),
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: ConversationRow) => (
        <CategoryTags conversation={record} />
      ),
    },
    {
      title: 'Inboxes',
      key: 'inboxes',
      render: (_t: unknown, record: ConversationRow) => inboxNames(record.threads),
    },
    {
      title: 'Dates',
      key: 'dates',
      width: 210,
      render: (_t: unknown, record: ConversationRow) =>
        [record.startedAt, record.closedAt].filter(Boolean).map(formatDate).join(' – '),
    },
    {
      title: 'Status',
      key: 'status',
      width: 90,
      render: (_t: unknown, record: ConversationRow) => (
        <ConversationStatusTag value={record.status} />
      ),
    },
  ];

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Table
        rowKey="_id"
        dataSource={conversations}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ x: 800 }}
        locale={{ emptyText: 'No conversations yet' }}
      />
      <div className="correspondence-step-actions">
        {active ? (
          <Space>
            <Button onClick={() => history.push(paths.conversationPath(active._id))}>
              Open Active Conversation
            </Button>
            <Button
              type="primary"
              onClick={() => history.push(paths.addIssueCategoryPath(active._id))}
            >
              Add Issue Category
            </Button>
          </Space>
        ) : (
          <Button type="primary" onClick={onNew}>
            New Conversation
          </Button>
        )}
      </div>
    </Space>
  );
};

export default ConversationsStep;
