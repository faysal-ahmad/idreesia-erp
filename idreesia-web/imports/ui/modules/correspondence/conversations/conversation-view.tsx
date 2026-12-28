import React, { useEffect, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ArrowLeftOutlined, PlusCircleOutlined, SyncOutlined } from '@ant-design/icons';
import { Button, Empty, Spin, Tabs } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { CorrespondenceConversationQuery } from 'meteor/idreesia-common/types/client-operations';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import CustomerPanel from './customer-panel';
import { ConversationStatusTag, staysInInbox } from './display';
import { CORRESPONDENCE_CONVERSATION } from './gql';
import PastConversations from './past-conversations';
import ThreadView from './thread-view';

type Conversation = NonNullable<
  CorrespondenceConversationQuery['correspondenceConversationById']
>;
type Props = RouteComponentProps<{ inboxId?: string; conversationId: string }>;

/** The first thread there is something to do in, preferably for this inbox. */
const threadToOpen = ({ threads }: Conversation, inboxId?: string) => {
  const active = threads.filter(thread => thread.status === ConversationStatus.ACTIVE);
  const here = (thread: { inboxId: string }) => thread.inboxId === inboxId;
  return (active.find(here) ?? active[0] ?? threads.find(here) ?? threads[0])?._id;
};

interface ThreadTabsProps extends Pick<Props, 'history' | 'location'> {
  conversation: Conversation;
  inboxId?: string;
  canManage: boolean;
  onChanged: () => void;
  onLeave: () => void;
}

/** A tab for each thread. What is typed in one stays when another is opened. */
const ThreadTabs = ({
  conversation,
  inboxId,
  canManage,
  onChanged,
  onLeave,
  history,
  location,
}: ThreadTabsProps) => {
  const { threads } = conversation;
  // Picked once, so that closing the open thread doesn't open another.
  const [firstId] = useState(() => threadToOpen(conversation, inboxId));
  const tabInUrl = new URLSearchParams(location.search).get('default-active-tab');
  const activeId = threads.some(thread => thread._id === tabInUrl) ? tabInUrl : firstId;

  // Leave the inbox when there is nothing else for it in the conversation.
  const handleMoved = (threadId: string, toInboxId: string) => {
    if (staysInInbox(threads, { threadId, toInboxId }, inboxId)) onChanged();
    else onLeave();
  };

  return (
    <Tabs
      className="correspondence-threads"
      activeKey={activeId ?? undefined}
      onChange={key => history.replace(`${location.pathname}?default-active-tab=${key}`)}
      items={threads.map(thread => ({
        key: thread._id,
        label: `${thread.issueCategory?.name}${
          thread.status === ConversationStatus.CLOSED ? ' (closed)' : ''
        }`,
        children: (
          <ThreadView
            thread={thread}
            conversation={conversation}
            isShown={thread._id === activeId}
            // Teams handle threads in their inboxes. From all conversations, the
            // front desk can only add issue categories and record follow-ups.
            canManage={canManage && !!inboxId}
            canFollowUp={canManage && !inboxId}
            onChanged={onChanged}
            onMoved={toInboxId => handleMoved(thread._id, toInboxId)}
            onFill={() =>
              history.push(paths.fillQuestionnairesPath(inboxId, conversation._id, thread._id))
            }
          />
        ),
      }))}
    />
  );
};

/**
 * One conversation: a tab for each issue category, and the person's other
 * conversations. Its threads may be in other inboxes than the one in the URL,
 * which is the one being browsed. Opened from all conversations, there is none,
 * and its threads can't be handled, only followed up. A closed conversation is in no inbox.
 */
const ConversationView = ({ match, history, location }: Props) => {
  const { inboxId, conversationId } = match.params;
  const client = useApolloClient();
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const { data, loading, error } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;
  const inbox = inboxes.find(item => item._id === inboxId);

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxId ? (inbox?.name ?? 'Inbox') : SubModuleNames.conversations,
    conversation?.conversationNumber ?? 'Conversation',
  ]);

  // Also when it has just been closed on this page.
  const hasLeftInbox = !!inboxId && conversation?.status === ConversationStatus.CLOSED;
  useEffect(() => {
    if (hasLeftInbox) {
      history.replace(`${paths.conversationPath(conversationId)}${location.search}`);
    }
  }, [hasLeftInbox, history, conversationId, location.search]);

  const goToList = () =>
    history.push(inboxId ? paths.inboxPath(inboxId) : paths.allConversationsPath);
  const reload = () => {
    // The conversation and its opened threads. A failure shows through the
    // queries' own errors.
    client
      .refetchQueries({ include: ['correspondenceConversation', 'correspondenceThreadTimeline'] })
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

  const canAdd =
    canManageConversations && conversation.status === ConversationStatus.ACTIVE;

  return (
    <div className="correspondence-conversation">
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
              <strong dir="auto">{conversation.customer?.name}</strong>{' '}
              <ConversationStatusTag value={conversation.status} />
            </div>
            <div className="correspondence-past-meta">{conversation.conversationNumber}</div>
          </div>
          {canAdd ? (
            <Button
              icon={<PlusCircleOutlined />}
              onClick={() =>
                history.push(paths.addIssueCategoryPath(conversation._id, inboxId))
              }
            >
              Add Issue Category
            </Button>
          ) : null}
          <Button icon={<SyncOutlined />} title="Reload Data" onClick={reload} />
        </div>
        <ThreadTabs
          key={conversation._id}
          conversation={conversation}
          inboxId={inboxId}
          canManage={canManageConversations}
          onChanged={reload}
          onLeave={goToList}
          history={history}
          location={location}
        />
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
