import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Empty, Select, Spin } from 'antd';

import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';

import { CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import { default as paths } from '../submodule-paths';
import { CategoryTags, ConversationStatusTag, formatDate } from './display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from './gql';

interface Props {
  customerId: string;
  /** The conversation being shown, which is left out. */
  conversationId: string;
  /** The inbox being browsed, which past conversations are opened in. */
  inboxId: string;
}

/** The customer's other conversations, whichever inbox handled them. */
const PastConversations = ({ customerId, conversationId, inboxId }: Props) => {
  const [issueCategoryId, setIssueCategoryId] = useState<string | undefined>();
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES);
  const { data, loading } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId, issueCategoryId: issueCategoryId ?? null },
    fetchPolicy: 'cache-and-network',
  });
  const conversations = (data?.correspondenceCustomerConversations ?? []).filter(
    item => item._id !== conversationId
  );

  return (
    <section className="correspondence-panel correspondence-past">
      <h4>Other Conversations</h4>
      <Select
        allowClear
        showSearch
        optionFilterProp="label"
        placeholder="All issue categories"
        value={issueCategoryId}
        onChange={value => setIssueCategoryId(value)}
        options={(categoriesData?.correspondenceIssueCategories ?? []).map(category => ({
          value: category._id,
          label: category.name,
        }))}
      />
      <div className="correspondence-past-items">
        {loading && !data ? <Spin /> : null}
        {data && conversations.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={issueCategoryId ? 'None in this category' : 'No other conversations'}
          />
        ) : null}
        {conversations.map(item => {
          const isActive = item.status === ConversationStatus.ACTIVE;
          return (
            <div className="correspondence-past-item" key={item._id}>
              <div className="correspondence-past-title">
                <Link to={paths.conversationPath(isActive ? item.inboxId : inboxId, item._id)}>
                  {item.conversationNumber}
                </Link>
                {isActive ? <ConversationStatusTag value={item.status} /> : null}
              </div>
              <div className="correspondence-past-meta">
                {formatDate(item.startedAt)}
                {item.closedAt ? ` – ${formatDate(item.closedAt)}` : ''} · {item.inboxName}
              </div>
              <CategoryTags categories={item.issueCategories} />
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PastConversations;
