import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@apollo/client/react';
import { Empty, Spin } from 'antd';

import { default as paths } from '../submodule-paths';
import { formatDate, issueCategoryNames, StateTag } from './display';
import { CORRESPONDENCE_PERSON_CONVERSATIONS } from './gql';

interface Props {
  personId: string;
  /** The conversation being shown, which is left out. */
  conversationId: string;
}

/** The person's other conversations, also those they reported for someone else. */
const OtherConversations = ({ personId, conversationId }: Props) => {
  const { data, loading } = useQuery(CORRESPONDENCE_PERSON_CONVERSATIONS, {
    variables: { personId },
    fetchPolicy: 'cache-and-network',
  });
  const conversations = (data?.correspondencePersonConversations ?? []).filter(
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
              <Link to={paths.conversationPath(item._id)}>{issueCategoryNames(item)}</Link>
              <StateTag value={item.state} />
            </div>
            <div className="correspondence-meta">
              {item.conversationNumber} · {formatDate(item.lastActivityAt)}
              {item.personWithIssue && item.personWithIssue._id !== personId ? (
                <>
                  {' '}
                  · For <bdi>{item.personWithIssue.name}</bdi>
                </>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default OtherConversations;
