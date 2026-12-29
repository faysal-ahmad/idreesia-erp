import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Empty, Spin } from 'antd';

import { default as paths } from '../submodule-paths';
import { formatDate, issueCategoryName, StateTag } from './display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from './gql';

interface Props {
  customerId: string;
  /** The conversation being shown, which is left out. */
  conversationId: string;
}

/** The person's conversations about other issue categories. */
const OtherConversations = ({ customerId, conversationId }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId },
    fetchPolicy: 'cache-and-network',
  });
  const conversations = (data?.correspondenceCustomerConversations ?? []).filter(
    item => item._id !== conversationId
  );

  return (
    <section className="correspondence-panel correspondence-other">
      <h4>Other Conversations</h4>
      <div className="correspondence-other-items">
        {loading && !data ? <Spin /> : null}
        {data && conversations.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No other conversations" />
        ) : null}
        {conversations.map(item => (
          <div className="correspondence-other-item" key={item._id}>
            <div className="correspondence-other-title">
              <Link to={paths.conversationPath(item._id)}>{issueCategoryName(item)}</Link>
              <StateTag value={item.state} />
            </div>
            <div className="correspondence-meta">
              {item.conversationNumber} · {formatDate(item.lastActivityAt)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OtherConversations;
