import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Space, Table } from 'antd';

import { ConversationState } from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceActiveConversationsQuery } from 'meteor/idreesia-common/types/client-operations';

import { formatDate, issueCategoryNames, StateTag } from '../conversations/display';
import { default as paths } from '../submodule-paths';

export type ActiveConversation = NonNullable<
  CorrespondenceActiveConversationsQuery['correspondenceActiveConversations']
>[number];

interface Props {
  /** Those of the person with the issue that aren't closed. */
  conversations: ActiveConversation[];
  onNew: () => void;
  onAddNote: (conversation: ActiveConversation) => void;
}

/**
 * Whether a call or letter starts a conversation or is a note on an active one, which
 * is only possible while that is pending a response.
 */
const ConversationStep = ({ conversations, onNew, onAddNote }: Props) => {
  const columns = [
    {
      title: 'Conversation',
      key: 'conversationNumber',
      width: 150,
      // In another tab, so that what is being logged stays as it is.
      render: (_t: unknown, record: ActiveConversation) => (
        <Link to={paths.conversationPath(record._id)} target="_blank">
          {record.conversationNumber}
        </Link>
      ),
    },
    {
      title: 'Issue Categories',
      key: 'issueCategories',
      render: (_t: unknown, record: ActiveConversation) => (
        <span dir="auto">{issueCategoryNames(record)}</span>
      ),
    },
    {
      title: 'Reported By',
      key: 'personReporting',
      render: (_t: unknown, record: ActiveConversation) => (
        <span dir="auto">
          {record.personReportingId === record.personWithIssueId
            ? 'Themselves'
            : record.personReporting?.name}
        </span>
      ),
    },
    {
      title: 'State',
      key: 'state',
      width: 180,
      render: (_t: unknown, record: ActiveConversation) => <StateTag value={record.state} />,
    },
    {
      title: 'Last Activity',
      key: 'lastActivityAt',
      width: 120,
      render: (_t: unknown, record: ActiveConversation) => formatDate(record.lastActivityAt),
    },
    {
      key: 'action',
      width: 110,
      render: (_t: unknown, record: ActiveConversation) =>
        record.state === ConversationState.PENDING_RESPONSE ? (
          <Button size="small" onClick={() => onAddNote(record)}>
            Add Note
          </Button>
        ) : null,
    },
  ];

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <div>
        These conversations of the person are active. Add a note to one that is pending a response,
        or start a new conversation.
      </div>
      <Table
        rowKey="_id"
        dataSource={conversations}
        columns={columns}
        bordered
        size="middle"
        tableLayout="fixed"
        pagination={false}
        scroll={{ x: 900 }}
      />
      <div className="correspondence-step-actions">
        <Button type="primary" onClick={onNew}>
          New Conversation
        </Button>
      </div>
    </Space>
  );
};

export default ConversationStep;
