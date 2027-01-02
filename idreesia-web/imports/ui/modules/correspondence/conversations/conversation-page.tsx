import React, { useLayoutEffect, useRef } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useApolloClient, useQuery } from '@apollo/client/react';
import { ArrowLeftOutlined, SyncOutlined } from '@ant-design/icons';
import { Alert, Button, Empty, Spin } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { ConversationState } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import { hasText, noteTexts } from '../common/language-texts';
import { NoteView } from '../common/language-view';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import {
  CallerFollowedUpTag,
  durationText,
  FollowUpDate,
  issueCategoryNames,
  otherReporter,
  stateName,
  StateTag,
} from './display';
import { CORRESPONDENCE_CONVERSATION, CORRESPONDENCE_CONVERSATION_TIMELINE } from './gql';
import { pathToList } from './list-path';
import OtherConversations from './other-conversations';
import ConversationActions from './conversation-actions';
import PeoplePanels from './people-panels';
import TokensPanel from './tokens-panel';
import Timeline, { isProfile, latestResponse, type TimelineEntry } from './timeline';

type Props = RouteComponentProps<{ state?: string; conversationId: string }>;

interface ConversationTimelineProps {
  entries: TimelineEntry[];
  loading: boolean;
  error?: Error;
}

const ConversationTimeline = ({ entries, loading, error }: ConversationTimelineProps) => {
  const timelineRef = useRef<HTMLDivElement>(null);

  // Start at the latest entry, and go to a new one when it is added.
  useLayoutEffect(() => {
    const timeline = timelineRef.current;
    if (timeline) timeline.scrollTop = timeline.scrollHeight;
  }, [entries.length]);

  return (
    <div className="correspondence-timeline" ref={timelineRef}>
      {loading ? <Spin /> : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Timeline entries={entries} />
    </div>
  );
};

/**
 * One conversation: its timeline, what can be done next, and the person's other
 * conversations. Opened from the list of a state, it returns there once it has left the state.
 */
const ConversationPage = ({ match, history, location }: Props) => {
  const { state, conversationId } = match.params;
  const client = useApolloClient();
  const { canEditPeople } = useCorrespondenceAccess();
  const { data, loading, error } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;
  const timeline = useQuery(CORRESPONDENCE_CONVERSATION_TIMELINE, {
    variables: { conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const entries = timeline.data?.correspondenceConversationTimeline ?? [];

  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    SubModuleNames.conversations,
    ...(state ? [stateName(state)] : []),
    conversation?.conversationNumber ?? 'Conversation',
  ]);

  const goToList = () => history.push(pathToList(state, location.state));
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

  const { personWithIssue, informationRequest, followUpAfter } = conversation;
  const reporter = otherReporter(conversation);
  // They are separate queries. An older timeline can have a response that was changed since.
  const isTimelineCurrent = entries.at(-1)?.sequence === conversation.version;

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
              <strong dir="auto">{issueCategoryNames(conversation)}</strong>{' '}
              <StateTag value={conversation.state} />
              <CallerFollowedUpTag at={conversation.callerFollowedUpAt} />
            </div>
            <div className="correspondence-meta">
              {conversation.conversationNumber} · <bdi>{personWithIssue?.name}</bdi>
              {reporter ? (
                <>
                  {' '}
                  (reported by <bdi>{reporter.name}</bdi>)
                </>
              ) : null}
              {conversation.state === ConversationState.RESPONSE_AVAILABLE && followUpAfter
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
          <ConversationActions
            key={conversation._id}
            conversation={conversation}
            response={isTimelineCurrent ? latestResponse(entries) : undefined}
            onChanged={reload}
            onStateChanged={state ? goToList : reload}
            onFill={() =>
              history.push(paths.fillQuestionnairesPath(conversation._id, state), location.state)
            }
          />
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
              hasText(noteTexts(informationRequest)) ? (
                <NoteView note={informationRequest} />
              ) : undefined
            }
          />
        ) : null}
        <ConversationTimeline
          key={`timeline-${conversation._id}`}
          entries={entries.filter(entry => !isProfile(entry))}
          loading={timeline.loading && !timeline.data}
          error={timeline.error}
        />
      </div>
      {personWithIssue ? (
        <aside className="correspondence-side">
          <PeoplePanels
            key={`people-${conversation._id}`}
            conversation={conversation}
            canEdit={canEditPeople}
            profiles={entries.filter(isProfile)}
          />
          <TokensPanel tokens={conversation.peghamTokens} onChanged={reload} />
          <OtherConversations personId={personWithIssue._id} conversationId={conversation._id} />
        </aside>
      ) : null}
    </div>
  );
};

export default ConversationPage;
