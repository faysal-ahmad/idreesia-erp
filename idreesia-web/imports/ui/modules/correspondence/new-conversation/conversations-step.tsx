import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Space, Spin, Table } from 'antd';

import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceCustomerConversationsQuery } from 'meteor/idreesia-common/types/client-operations';

import { CategoryTags, ConversationStatusTag, formatDate } from '../conversations/display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from '../conversations/gql';
import { default as paths } from '../submodule-paths';

type ConversationRow = NonNullable<
  CorrespondenceCustomerConversationsQuery['correspondenceCustomerConversations']
>[number];

interface Props {
  personId: string;
  /** The inbox being browsed, which closed conversations are opened in. */
  inboxId: string;
  onNew: () => void;
}

/** The person's conversations: add to an active one, or start a new one. */
const ConversationsStep = ({ personId, inboxId, onNew }: Props) => {
  const { data, loading, error } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId: personId, issueCategoryId: null },
    fetchPolicy: 'network-only',
  });
  const conversations = data?.correspondenceCustomerConversations ?? [];
  const pathOf = (item: ConversationRow) =>
    paths.conversationPath(
      item.status === ConversationStatus.ACTIVE ? item.inboxId : inboxId,
      item._id
    );

  if (loading && !data) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error.message} />;

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: ConversationRow) => (
        <Link to={pathOf(record)}>{record.conversationNumber}</Link>
      ),
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: ConversationRow) => (
        <CategoryTags categories={record.issueCategories} />
      ),
    },
    { title: 'Inbox', dataIndex: 'inboxName', key: 'inboxName' },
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
    {
      key: 'action',
      width: 130,
      render: (_t: unknown, record: ConversationRow) =>
        record.status === ConversationStatus.ACTIVE ? (
          <Link to={pathOf(record)}>Add Message</Link>
        ) : null,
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
        <Button type="primary" onClick={onNew}>
          New Conversation
        </Button>
      </div>
    </Space>
  );
};

export default ConversationsStep;
