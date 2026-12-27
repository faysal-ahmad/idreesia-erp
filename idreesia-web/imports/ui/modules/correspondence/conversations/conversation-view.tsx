import React, { useLayoutEffect, useRef } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { ArrowLeftOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Spin } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import { default as paths } from '../submodule-paths';
import Composer from './composer';
import ConversationActions from './conversation-actions';
import CustomerPanel from './customer-panel';
import { CategoryTags, ConversationStatusTag } from './display';
import { CORRESPONDENCE_CONVERSATION } from './gql';
import PastConversations from './past-conversations';
import Timeline from './timeline';

type Props = RouteComponentProps<{ inboxId: string; conversationId: string }>;

/**
 * One conversation: its timeline, what can be done to it, and the customer's
 * other conversations. A past conversation may have been handled by another
 * inbox than the one in the URL, which is the one being browsed.
 */
const ConversationView = ({ match, history }: Props) => {
  const { inboxId, conversationId } = match.params;
  const timelineRef = useRef<HTMLDivElement>(null);
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;
  const entries = data?.correspondenceConversationTimeline ?? [];

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxes.find(inbox => inbox._id === inboxId)?.name ?? 'Inbox',
    conversation?.conversationNumber ?? 'Conversation',
  ]);

  // Start at the latest entry, and go to a new one when it is added.
  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (timeline) timeline.scrollTop = timeline.scrollHeight;
  }, [conversationId, entries.length]);

  const goToInbox = () => history.push(paths.inboxPath(inboxId));
  const reload = () => {
    // A failure shows through the query's own error.
    refetch().catch(() => undefined);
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
        <Button onClick={goToInbox}>Back to the Inbox</Button>
      </Empty>
    );
  }

  const isActive = conversation.status === ConversationStatus.ACTIVE;

  return (
    <div className="correspondence-conversation">
      <div className="correspondence-main">
        <div className="correspondence-header">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            title="Back to the inbox"
            onClick={goToInbox}
          />
          <div className="correspondence-header-title">
            <div>
              <strong dir="auto">{conversation.customer?.name}</strong>{' '}
              <ConversationStatusTag value={conversation.status} />
              <CategoryTags categories={conversation.issueCategories} />
            </div>
            <div className="correspondence-past-meta">
              {conversation.conversationNumber} · {conversation.inboxName}
            </div>
          </div>
          {canManageConversations ? (
            <ConversationActions
              key={conversation._id}
              conversation={conversation}
              onChanged={reload}
              onForwarded={goToInbox}
            />
          ) : null}
          <Button icon={<SyncOutlined />} title="Reload Data" onClick={reload} />
        </div>
        <div className="correspondence-timeline" ref={timelineRef}>
          <Timeline entries={entries} />
        </div>
        {isActive && canManageConversations ? (
          <Composer
            key={conversation._id}
            conversationId={conversation._id}
            inboxId={conversation.inboxId}
            onChanged={reload}
          />
        ) : null}
      </div>
      {conversation.customer ? (
        <aside className="correspondence-side">
          <CustomerPanel customer={conversation.customer} canEdit={canManageConversations} />
          <PastConversations
            key={conversation.customer._id}
            customerId={conversation.customer._id}
            conversationId={conversation._id}
            inboxId={inboxId}
          />
        </aside>
      ) : null}
    </div>
  );
};

export default ConversationView;
