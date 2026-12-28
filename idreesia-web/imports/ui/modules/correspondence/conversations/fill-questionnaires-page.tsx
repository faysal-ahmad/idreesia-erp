import React, { useRef, useState } from 'react';
import { Prompt, type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Empty, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { MAX_CONVERSATION_MESSAGE_LENGTH } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';
import {
  answersToMessage,
  missingRequired,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import QuestionForm from '../common/question-form';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import { default as paths } from '../submodule-paths';
import CustomerPanel from './customer-panel';
import { PlainText, scriptClass, staysInInbox } from './display';
import {
  CORRESPONDENCE_CONVERSATION,
  CORRESPONDENCE_REQUESTED_QUESTIONNAIRES,
  PROVIDE_CORRESPONDENCE_INFORMATION,
} from './gql';

type Props = RouteComponentProps<{ inboxId: string; conversationId: string; threadId: string }>;

/**
 * Fills in the questionnaires another inbox asked for, with the person. The
 * answers become a message, and the thread goes back to that inbox.
 */
const FillQuestionnairesPage = ({ match, history }: Props) => {
  const { inboxId, conversationId, threadId } = match.params;
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  // By questionnaire id.
  const [answers, setAnswers] = useState<Record<string, QuestionAnswers>>({});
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
    skip: !canManageConversations,
    variables: { threadId },
    fetchPolicy: 'no-cache',
  });
  const [provide] = useMutation(PROVIDE_CORRESPONDENCE_INFORMATION);
  const conversation = data?.correspondenceConversationById;
  const thread = conversation?.threads.find(item => item._id === threadId);
  const request = thread?.informationRequest;
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxes.find(item => item._id === inboxId)?.name ?? 'Inbox',
    conversation?.conversationNumber ?? 'Conversation',
    'Fill Questionnaires',
  ]);

  const goBack = () => history.push(paths.threadPath(conversationId, threadId, inboxId));

  const questionnaires = (questionsData?.correspondenceRequestedQuestionnaires ?? []).map(item => {
    const questions = item.questions as FlowQuestion[];
    const itemAnswers = answers[item._id] ?? {};
    return {
      ...item,
      questions,
      answers: itemAnswers,
      text: answersToMessage(questions, itemAnswers),
    };
  });
  const answered = questionnaires.filter(item => item.text);
  const prompt = (
    <Prompt
      when={answered.length > 0}
      message={() => isSaved.current || 'The answers have not been posted. Leave without posting them?'}
    />
  );

  if ((loading && !data) || (questionsLoading && !questionsData)) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  // Answers already typed stay on the page, to copy them, if the request is
  // answered or sent back by someone else.
  if (!canManageConversations || !conversation || !thread || (!request && !answered.length)) {
    return (
      <Empty description={error?.message ?? 'There is no information to get here'}>
        <Button onClick={goBack}>Back to the Conversation</Button>
      </Empty>
    );
  }

  const handleSubmit = async () => {
    if (!request) return;
    const [firstMissing] = questionnaires.flatMap(item =>
      missingRequired(item.questions, item.answers)
    );
    if (firstMissing) {
      setShowMissing(true);
      message.error('Please answer the required questions.', 5);
      document
        .getElementById(`question-${firstMissing._id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!answered.length) {
      message.error('Please answer at least one question.', 5);
      return;
    }
    if (answered.map(item => item.text).join('\n\n').length > MAX_CONVERSATION_MESSAGE_LENGTH) {
      message.error(
        `The answers are too long together (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`,
        5
      );
      return;
    }
    setSaving(true);
    try {
      await provide({
        variables: {
          threadId,
          requestId: request._id,
          answers: answered.map(item => ({ questionnaireId: item._id, text: item.text })),
        },
      });
      isSaved.current = true;
      message.success(`Answers posted and sent back to ${request.inboxName}`, 3);
      const moved = { threadId, toInboxId: request.inboxId };
      history.push(
        staysInInbox(conversation.threads, moved, inboxId)
          ? paths.threadPath(conversationId, threadId, inboxId)
          : paths.inboxPath(inboxId)
      );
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
      {conversation.customer ? (
        <div className="correspondence-new-person">
          <CustomerPanel customer={conversation.customer} canEdit />
        </div>
      ) : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      <Alert
        type={request ? 'info' : 'warning'}
        style={{ marginBottom: 16 }}
        title={
          request
            ? `${request.inboxName} asked for this about ${thread.issueCategory?.name}`
            : 'This request has already been answered or sent back by someone else.'
        }
        description={request?.note ? <PlainText text={request.note} /> : undefined}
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
        <section key={item._id} className="correspondence-questionnaire">
          <h3 dir="auto" className={scriptClass(item.name)}>
            {item.name}
          </h3>
          <QuestionForm
            questions={item.questions}
            answers={item.answers}
            onChange={next => setAnswers(current => ({ ...current, [item._id]: next }))}
            showMissing={showMissing}
          />
        </section>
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
          Post Answers and Send Back
        </Button>
      </div>
    </div>
  );
};

export default FillQuestionnairesPage;
