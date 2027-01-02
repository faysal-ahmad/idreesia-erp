import React, { useRef, useState } from 'react';
import { Prompt, type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Empty, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import type { FlowQuestion } from 'meteor/idreesia-common/utilities/correspondence-questions';

import { hasText, noteTexts } from '../common/language-texts';
import { NoteView } from '../common/language-view';
import QuestionnaireSection, { showFirstMissing } from '../common/questionnaire-section';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useFilledQuestionnaires from '../common/use-filled-questionnaires';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { issueCategoryNames, stateName } from './display';
import {
  CORRESPONDENCE_REQUESTED_QUESTIONNAIRES,
  CORRESPONDENCE_CONVERSATION,
  PROVIDE_CORRESPONDENCE_INFORMATION,
} from './gql';
import { pathToList } from './list-path';
import PeoplePanels from './people-panels';

type Props = RouteComponentProps<{ state?: string; conversationId: string }>;

/**
 * Fills in the questionnaires that were requested, with the person. The answers
 * become messages, and the conversation then waits for a response again.
 */
const FillQuestionnairesPage = ({ match, history, location }: Props) => {
  const { state, conversationId } = match.params;
  const { canCorrespond, canEditPeople } = useCorrespondenceAccess();
  const [showMissing, setShowMissing] = useState(false);
  const [saving, setSaving] = useState(false);
  const isSaved = useRef(false);
  const { data, loading, refetch } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const {
    data: questionsData,
    loading: questionsLoading,
    error,
  } = useQuery(CORRESPONDENCE_REQUESTED_QUESTIONNAIRES, {
    skip: !canCorrespond,
    variables: { conversationId },
    fetchPolicy: 'no-cache',
  });
  const [provide] = useMutation(PROVIDE_CORRESPONDENCE_INFORMATION);
  const conversation = data?.correspondenceConversationById;
  const request = conversation?.informationRequest;
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    SubModuleNames.conversations,
    ...(state ? [stateName(state)] : []),
    conversation?.conversationNumber ?? 'Conversation',
    'Fill Questionnaires',
  ]);

  const goBack = () => history.push(paths.conversationPath(conversationId, state), location.state);

  const filled = useFilledQuestionnaires(
    conversation?.personWithIssue?._id,
    (questionsData?.correspondenceRequestedQuestionnaires ?? []).map(item => ({
      ...item,
      questions: item.questions as FlowQuestion[],
    })),
    // It was requested, so new answers are most likely wanted.
    'ask'
  );
  const questionnaires = filled.items;
  const answered = questionnaires.filter(item => item.input);
  const prompt = (
    <Prompt
      when={questionnaires.some(item => item.isTyped)}
      message={() =>
        isSaved.current || 'The answers have not been posted. Leave without posting them?'
      }
    />
  );

  if (
    (loading && !data) ||
    (questionsLoading && !questionsData) ||
    (!!conversation && !filled.isReady && !filled.error)
  ) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  // Answers already typed stay on the page, to copy them, if the request is
  // answered or sent back by someone else.
  if (!canCorrespond || !conversation || (!request && !answered.length)) {
    return (
      <Empty description={error?.message ?? 'There is no information to get here'}>
        <Button onClick={goBack}>Back to the Conversation</Button>
      </Empty>
    );
  }

  const handleSubmit = async () => {
    if (!request) return;
    if (showFirstMissing(questionnaires)) {
      setShowMissing(true);
      message.error('Please answer the required questions.', 5);
      return;
    }
    if (!answered.length) {
      message.error('Please answer at least one question.', 5);
      return;
    }
    if (answered.some(item => (item.input?.text ?? '').length > MAX_CONVERSATION_MESSAGE_LENGTH)) {
      message.error(
        `The answers to a questionnaire are too long (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`,
        5
      );
      return;
    }
    setSaving(true);
    try {
      await provide({
        variables: {
          conversationId,
          requestId: request._id,
          questionnaires: answered.flatMap(item => item.input ?? []),
        },
      });
      isSaved.current = true;
      message.success('Answers posted', 3);
      // It is no longer in the list of the state it was opened from.
      if (state) history.push(pathToList(state, location.state));
      else goBack();
    } catch (submitError) {
      message.error((submitError as Error).message, 5);
      setSaving(false);
      refetch().catch(() => undefined);
    }
  };

  // Deleted, or left without active questions, since they were requested.
  const unavailable = (request?.questionnaires ?? []).filter(
    item => !questionnaires.some(questionnaire => questionnaire._id === item._id)
  );

  return (
    <div className="correspondence-new">
      {prompt}
      <div className="correspondence-new-people">
        <PeoplePanels conversation={conversation} canEdit={canEditPeople} />
      </div>
      {filled.error ? <Alert type="error" showIcon title={filled.error.message} /> : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Alert
        type={request ? 'info' : 'warning'}
        style={{ marginBottom: 16 }}
        title={
          request
            ? `Requested about ${issueCategoryNames(conversation)}`
            : 'This request has already been answered or sent back by someone else.'
        }
        description={
          request && hasText(noteTexts(request)) ? <NoteView note={request} /> : undefined
        }
      />
      {unavailable.length && !error ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={`No longer has any questions: ${unavailable.map(item => item.name).join(', ')}`}
        />
      ) : null}
      {questionnaires.map(item => (
        <QuestionnaireSection key={item._id} item={item} showMissing={showMissing} />
      ))}
      <div className="correspondence-new-footer">
        <Button disabled={saving} onClick={goBack}>
          Cancel
        </Button>
        <Button
          type="primary"
          disabled={!request || !questionnaires.length}
          loading={saving}
          onClick={handleSubmit}
        >
          Post Answers
        </Button>
      </div>
    </div>
  );
};

export default FillQuestionnairesPage;
