import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Space, Table } from 'antd';

import type { CorrespondenceCustomerConversationsQuery } from 'meteor/idreesia-common/types/client-operations';

import { default as paths } from '../submodule-paths';
import { CallerFollowedUpTag, formatDateTime, issueCategoryName, StateTag } from './display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from './gql';

type ConversationRow = NonNullable<
  CorrespondenceCustomerConversationsQuery['correspondenceCustomerConversations']
>[number];

interface Props {
  customerId: string;
  /** The conversation of the row, which is left out. */
  conversationId: string;
  /** The filters of the list, to return to it. */
  listSearch: string;
}

/** Under a row of All Conversations: the person's other ones, in any state, latest activity first. */
const PersonConversationsPanel = ({ customerId, conversationId, listSearch }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId },
    fetchPolicy: 'cache-and-network',
  });

  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      render: (_t: unknown, record: ConversationRow) => (
        <Link to={{ pathname: paths.conversationPath(record._id), state: { listSearch } }}>
          {record.conversationNumber}
        </Link>
      ),
    },
    {
      title: 'Issue Category',
      key: 'issueCategory',
      render: (_t: unknown, record: ConversationRow) => (
        <Space size={[4, 4]} wrap>
          <span dir="auto">{issueCategoryName(record)}</span>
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
      title: 'Last Activity',
      key: 'lastActivityAt',
      width: 190,
      render: (_t: unknown, record: ConversationRow) => formatDateTime(record.lastActivityAt),
    },
  ];

  return (
    <Table
      rowKey="_id"
      size="small"
      bordered
      tableLayout="fixed"
      pagination={false}
      loading={loading && !data}
      dataSource={(data?.correspondenceCustomerConversations ?? []).filter(
        item => item._id !== conversationId
      )}
      columns={columns}
      locale={{ emptyText: 'No other conversations' }}
    />
  );
};

export default PersonConversationsPanel;
