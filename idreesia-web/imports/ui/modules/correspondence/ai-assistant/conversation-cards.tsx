import React from 'react';
import { Link } from 'react-router-dom';
import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import { Spin } from 'antd';

import type {
  CorrespondenceAiConversationCardQuery,
  CorrespondenceAiConversationCardQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

import {
  CallerFollowedUpTag,
  ConversationPerson,
  FollowUpDate,
  issueCategoryNames,
  StateTag,
} from '../conversations/display';
import { default as paths } from '../submodule-paths';

const CORRESPONDENCE_AI_CONVERSATION_CARD: TypedDocumentNode<
  CorrespondenceAiConversationCardQuery,
  CorrespondenceAiConversationCardQueryVariables
> = gql`
  query correspondenceAiConversationCard($_id: String!) {
    correspondenceConversationById(_id: $_id) {
      _id
      conversationNumber
      state
      callerFollowedUpAt
      followUpDate
      issueCategories {
        _id
        name
      }
      personWithIssue {
        _id
        name
      }
      personReporting {
        _id
        name
      }
    }
  }
`;

/**
 * One conversation as it is now, loaded through the normal query under the user's own
 * permissions, with links to it and its people.
 */
const ConversationCard = ({ conversationId }: { conversationId: string }) => {
  const { data, loading } = useQuery(CORRESPONDENCE_AI_CONVERSATION_CARD, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;

  if (loading && !conversation) {
    return (
      <div className="correspondence-ai-card">
        <Spin size="small" />
      </div>
    );
  }
  if (!conversation) {
    return (
      <div className="correspondence-ai-card correspondence-ai-chat-muted">
        This conversation could not be loaded.
      </div>
    );
  }
  return (
    <div className="correspondence-ai-card">
      <div className="correspondence-ai-card-body">
        <Link
          className="correspondence-ai-card-name"
          to={paths.conversationPath(conversation._id)}
        >
          {conversation.conversationNumber}
        </Link>
        <ConversationPerson conversation={conversation} />
        <div dir="auto" className="correspondence-ai-chat-muted">
          {issueCategoryNames(conversation)}
        </div>
        <div className="correspondence-ai-card-meta">
          <StateTag value={conversation.state} />
          <CallerFollowedUpTag at={conversation.callerFollowedUpAt} />
        </div>
        {conversation.followUpDate ? (
          <div className="correspondence-ai-chat-muted">
            Followup on <FollowUpDate value={conversation.followUpDate} />
          </div>
        ) : null}
      </div>
    </div>
  );
};

interface Props {
  conversationIds: string[];
  title?: string | null;
}

/** Conversations the assistant chose to show below its answer. */
const ConversationCards = ({ conversationIds, title }: Props) => (
  <div className="correspondence-ai-result">
    {title ? (
      <div className="correspondence-ai-result-head">
        <span className="correspondence-ai-result-title">{title}</span>
      </div>
    ) : null}
    <div className="correspondence-ai-cards">
      {conversationIds.map(conversationId => (
        <ConversationCard key={conversationId} conversationId={conversationId} />
      ))}
    </div>
  </div>
);

export default ConversationCards;
