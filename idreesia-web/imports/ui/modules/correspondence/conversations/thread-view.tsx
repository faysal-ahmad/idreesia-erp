import React, { useLayoutEffect, useRef } from 'react';
import { useQuery } from '@apollo/client/react';
import { Alert, Spin } from 'antd';

import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';

import Composer from './composer';
import FollowUp from './follow-up';
import { CORRESPONDENCE_THREAD_TIMELINE } from './gql';
import InformationRequest from './information-request';
import ThreadActions, { type Props as ThreadActionsProps, type Thread } from './thread-actions';
import Timeline from './timeline';

interface Props {
  thread: Thread;
  conversation: ThreadActionsProps['conversation'];
  /** Whether its tab is open. */
  isShown: boolean;
  /** Handle the thread, as a team does in its inbox. */
  canManage: boolean;
  /** Record that the person called again, as the front desk does. */
  canFollowUp: boolean;
  onChanged: () => void;
  /** Called after it moved to another inbox. */
  onMoved: (toInboxId: string) => void;
  /** Opens the page to fill in the questionnaires that were requested. */
  onFill: () => void;
}

/** One thread of a conversation: its timeline, what can be done to it, and the message box. */
const ThreadView = ({
  thread,
  conversation,
  isShown,
  canManage,
  canFollowUp,
  onChanged,
  onMoved,
  onFill,
}: Props) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const { data, loading, error } = useQuery(CORRESPONDENCE_THREAD_TIMELINE, {
    variables: { threadId: thread._id },
    fetchPolicy: 'cache-and-network',
  });
  const entries = data?.correspondenceThreadTimeline ?? [];

  // Start at the latest entry, and go to a new one when it is added.
  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (timeline && isShown) timeline.scrollTop = timeline.scrollHeight;
  }, [isShown, entries.length]);

  return (
    <div className="correspondence-thread">
      <div className="correspondence-thread-header">
        <span className="correspondence-past-meta">{thread.inboxName}</span>
        {canManage ? (
          <ThreadActions
            thread={thread}
            conversation={conversation}
            onChanged={onChanged}
            onMoved={onMoved}
          />
        ) : null}
        {canFollowUp && conversation.status === ConversationStatus.ACTIVE ? (
          <FollowUp thread={thread} onChanged={onChanged} />
        ) : null}
      </div>
      {thread.informationRequest ? (
        <InformationRequest
          threadId={thread._id}
          request={thread.informationRequest}
          canManage={canManage}
          onFill={onFill}
          onMoved={onMoved}
          onChanged={onChanged}
        />
      ) : null}
      <div className="correspondence-timeline" ref={timelineRef}>
        {loading && !data ? <Spin /> : null}
        {error ? <Alert type="error" showIcon title={error.message} /> : null}
        <Timeline entries={entries} />
      </div>
      {canManage && thread.status === ConversationStatus.ACTIVE ? (
        <Composer threadId={thread._id} inboxId={thread.inboxId} onChanged={onChanged} />
      ) : null}
    </div>
  );
};

export default ThreadView;
