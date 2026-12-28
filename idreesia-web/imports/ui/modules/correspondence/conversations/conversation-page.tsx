import React, { useLayoutEffect, useRef } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ArrowLeftOutlined, SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Empty, Spin } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { ConversationState } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import Composer from './composer';
import CustomerPanel from './customer-panel';
import { CallerFollowedUpTag, durationText, FollowUpDate, PlainText, StateTag } from './display';
import { CORRESPONDENCE_CONVERSATION, CORRESPONDENCE_CONVERSATION_TIMELINE } from './gql';
import { pathToList } from './list-path';
import OtherConversations from './other-conversations';
import ConversationActions from './conversation-actions';
import Timeline from './timeline';

type Props = RouteComponentProps<{ inboxId?: string; conversationId: string }>;

const ConversationTimeline = ({ conversationId }: { conversationId: string }) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { data, loading, error } = useQuery(CORRESPONDENCE_CONVERSATION_TIMELINE, {
    variables: { conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const entries = data?.correspondenceConversationTimeline ?? [];

  // Start at the latest entry, and go to a new one when it is added.
  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (timeline) timeline.scrollTop = timeline.scrollHeight;
  }, [entries.length]);

  return (
    <div className="correspondence-timeline" ref={timelineRef}>
      {loading && !data ? <Spin /> : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Timeline entries={entries} />
    </div>
  );
};

/**
 * One conversation: its timeline, what can be done next, and the person's other
 * conversations. Opened from an inbox, it returns there once it has left the inbox.
 */
const ConversationPage = ({ match, history, location }: Props) => {
  const { inboxId, conversationId } = match.params;
  const client = useApolloClient();
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const { data, loading, error } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxId
      ? (inboxes.find(item => item._id === inboxId)?.name ?? 'Inbox')
      : SubModuleNames.conversations,
    conversation?.conversationNumber ?? 'Conversation',
  ]);

  const goToList = () => history.push(pathToList(inboxId, location.state));
  const reload = () => {
    // A failure shows through the queries' own errors.
    client
      .refetchQueries({
        include: ['correspondenceConversation', 'correspondenceConversationTimeline'],
      })
      .catch(() => undefined);
  };

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!conversation) {
    return (
      <Empty description={error?.message ?? 'Conversation not found'}>
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  const { customer, informationRequest, followUpAfter } = conversation;

  return (
    <div className="correspondence-conversation-page">
      <div className="correspondence-main">
        <div className="correspondence-header">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            title="Back to the list"
            onClick={goToList}
          />
          <div className="correspondence-header-title">
            <div>
              <strong dir="auto">{conversation.issueCategory?.name}</strong>{' '}
              <StateTag value={conversation.state} />
              <CallerFollowedUpTag at={conversation.callerFollowedUpAt} />
            </div>
            <div className="correspondence-meta">
              {conversation.conversationNumber} · <span dir="auto">{customer?.name}</span>
              {followUpAfter
                ? ` · Followup required ${durationText(followUpAfter)} after the response is delivered`
                : null}
              {conversation.followUpDate ? (
                <>
                  {' '}
                  · Follow up on <FollowUpDate value={conversation.followUpDate} />
                </>
              ) : null}
            </div>
          </div>
          {canManageConversations ? (
            <ConversationActions
              key={conversation._id}
              conversation={conversation}
              answeredIds={(customer?.questionnaireAnswers ?? []).map(
                answer => answer.questionnaireId
              )}
              onChanged={reload}
              onStateChanged={inboxId ? goToList : reload}
              onFill={() =>
                history.push(
                  paths.fillQuestionnairesPath(conversation._id, inboxId),
                  location.state
                )
              }
            />
          ) : null}
          <Button icon={<SyncOutlined />} title="Reload Data" onClick={reload} />
        </div>
        {informationRequest ? (
          <Alert
            type="warning"
            showIcon
            banner
            title={`Information to get from the person: ${informationRequest.questionnaires
              .map(questionnaire => questionnaire.name)
              .join(', ')}`}
            description={
              informationRequest.note ? <PlainText text={informationRequest.note} /> : undefined
            }
          />
        ) : null}
        <ConversationTimeline
          key={`timeline-${conversation._id}`}
          conversationId={conversation._id}
        />
        {canManageConversations && conversation.state !== ConversationState.CLOSED ? (
          <Composer
            key={`composer-${conversation._id}`}
            conversationId={conversation._id}
            onChanged={reload}
          />
        ) : null}
      </div>
      {customer ? (
        <aside className="correspondence-side">
          <CustomerPanel customer={customer} canEdit={canManageConversations} />
          <OtherConversations customerId={customer._id} conversationId={conversation._id} />
        </aside>
      ) : null}
    </div>
  );
};

export default ConversationPage;
