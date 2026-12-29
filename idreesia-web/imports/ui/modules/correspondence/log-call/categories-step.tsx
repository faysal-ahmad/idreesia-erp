import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Form, Select, Space, Spin, Table } from 'antd';

import { MAX_CALL_CATEGORIES } from 'meteor/idreesia-common/constants/correspondence';
import type { CorrespondenceCustomerConversationsQuery } from 'meteor/idreesia-common/types/client-operations';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import { default as paths } from '../submodule-paths';
import { formatDate, StateTag } from '../conversations/display';

type AnyConversation = NonNullable<
  CorrespondenceCustomerConversationsQuery['correspondenceCustomerConversations']
>[number];
export type PersonConversation = AnyConversation & { issueCategoryId: string };

export const hasIssueCategory = (
  conversation: AnyConversation
): conversation is PersonConversation => !!conversation.issueCategoryId;

interface Props {
  /** The person's conversations that have an issue category. */
  conversations: PersonConversation[];
  loading: boolean;
  error?: string;
  categoryIds: string[];
  onChange: (categoryIds: string[]) => void;
  onNext: () => void;
}

const columns = [
  {
    title: 'Issue Category',
    key: 'issueCategory',
    render: (_t: unknown, record: PersonConversation) => (
      <span dir="auto">{record.issueCategory?.name}</span>
    ),
  },
  {
    title: 'State',
    key: 'state',
    width: 190,
    render: (_t: unknown, record: PersonConversation) => <StateTag value={record.state} />,
  },
  {
    title: 'Last Activity',
    key: 'lastActivityAt',
    width: 130,
    render: (_t: unknown, record: PersonConversation) => formatDate(record.lastActivityAt),
  },
  {
    title: 'Conversation',
    key: 'conversationNumber',
    width: 150,
    // In another tab, so that the call being logged stays as it is.
    render: (_t: unknown, record: PersonConversation) => (
      <Link to={paths.conversationPath(record._id)} target="_blank">
        {record.conversationNumber}
      </Link>
    ),
  },
];

/** What the call is about: things the person already has a conversation about, new ones, or both. */
const CategoriesStep = ({
  conversations,
  loading,
  error,
  categoryIds,
  onChange,
  onNext,
}: Props) => {
  const { data } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  if (loading) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error} />;

  const existingIds = conversations.map(conversation => conversation.issueCategoryId);
  const picked = categoryIds.filter(id => existingIds.includes(id));
  const added = categoryIds.filter(id => !existingIds.includes(id));
  const newOptions = (data?.correspondenceIssueCategories ?? [])
    .filter(category => category.isActive && !existingIds.includes(category._id))
    .map(category => ({ value: category._id, label: category.name }));

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      {conversations.length ? (
        <>
          <div>Pick what the person is calling about again:</div>
          <Table
            rowKey="issueCategoryId"
            dataSource={conversations}
            columns={columns}
            rowSelection={{
              selectedRowKeys: picked,
              onChange: keys => onChange([...keys.map(String), ...added]),
            }}
            bordered
            size="middle"
            tableLayout="fixed"
            pagination={false}
            scroll={{ x: 700 }}
          />
        </>
      ) : null}
      <Form layout="vertical" style={{ width: '100%' }}>
        <Form.Item
          label={conversations.length ? 'Something new' : 'What the call is about'}
          style={{ marginBottom: 0 }}
        >
          <Select
            aria-label="Issue Categories"
            mode="multiple"
            optionFilterProp="label"
            placeholder="Issue categories"
            maxCount={Math.max(MAX_CALL_CATEGORIES - picked.length, 0)}
            value={added}
            onChange={value => onChange([...picked, ...value])}
            options={newOptions}
          />
        </Form.Item>
      </Form>
      <div className="correspondence-step-actions">
        <Button type="primary" disabled={!categoryIds.length} onClick={onNext}>
          Next
        </Button>
      </div>
    </Space>
  );
};

export default CategoriesStep;
