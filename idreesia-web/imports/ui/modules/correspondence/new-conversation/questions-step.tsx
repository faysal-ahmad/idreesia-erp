import React, { useRef, useState } from 'react';
import { Prompt } from 'react-router';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert, Button, Input, Select, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import {
  ConversationStatus,
  MAX_CONVERSATION_MESSAGE_LENGTH,
  MessageDirection,
} from 'meteor/idreesia-common/constants/correspondence';
import {
  answersToMessage,
  missingRequired,
  type FlowQuestion,
  type QuestionAnswers,
} from 'meteor/idreesia-common/utilities/correspondence-questions';

import { CORRESPONDENCE_ACTIVE_QUESTIONS, CORRESPONDENCE_ISSUE_CATEGORIES } from '../common/gql';
import QuestionForm from '../common/question-form';
import { scriptClass } from '../conversations/display';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from '../conversations/gql';
import { default as paths } from '../submodule-paths';
import { START_CORRESPONDENCE_CONVERSATION } from './gql';

interface Props {
  inboxId: string;
  personId: string;
  onStarted: (conversationId: string) => void;
}

/**
 * Picks the issue category and asks its questions. The questions and answers
 * become the first message; a category without questions has a box for it.
 */
const QuestionsStep = ({ inboxId, personId, onStarted }: Props) => {
  const [issueCategoryId, setIssueCategoryId] = useState<string | undefined>();
  const [answers, setAnswers] = useState<QuestionAnswers>({});
  const [text, setText] = useState('');
  const [showMissing, setShowMissing] = useState(false);
  const isStarted = useRef(false);
  const { data: categoriesData } = useQuery(CORRESPONDENCE_ISSUE_CATEGORIES, {
    fetchPolicy: 'cache-and-network',
  });
  const { data, loading, error } = useQuery(CORRESPONDENCE_ACTIVE_QUESTIONS, {
    skip: !issueCategoryId,
    variables: { issueCategoryId: issueCategoryId ?? '' },
    fetchPolicy: 'no-cache',
  });
  const [startConversation, { loading: starting }] = useMutation(
    START_CORRESPONDENCE_CONVERSATION
  );
  const { data: conversationsData } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId: personId, issueCategoryId: null },
    fetchPolicy: 'cache-and-network',
  });
  // There can be one active conversation about each issue category.
  const active = (conversationsData?.correspondenceCustomerConversations ?? []).find(
    item =>
      item.status === ConversationStatus.ACTIVE &&
      item.issueCategories.some(category => category._id === issueCategoryId)
  );
  const isReady = !!issueCategoryId && !active && !loading && !!data;
  const questions = (data?.correspondenceActiveQuestions ?? []) as FlowQuestion[];
  const hasQuestions = questions.length > 0;
  const messageText = hasQuestions ? answersToMessage(questions, answers) : text.trim();

  const handleStart = async () => {
    if (!issueCategoryId) return;
    const [firstMissing] = missingRequired(questions, answers);
    if (firstMissing) {
      setShowMissing(true);
      message.error('Please answer the required questions.', 5);
      document
        .getElementById(`question-${firstMissing._id}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (!messageText) {
      message.error(
        hasQuestions ? 'Please answer at least one question.' : 'Please enter the message.',
        5
      );
      return;
    }
    if (messageText.length > MAX_CONVERSATION_MESSAGE_LENGTH) {
      message.error(
        `The answers are too long together (at most ${MAX_CONVERSATION_MESSAGE_LENGTH} characters).`,
        5
      );
      return;
    }
    try {
      const { data: result } = await startConversation({
        variables: {
          inboxId,
          customerId: personId,
          issueCategoryId,
          message: { direction: MessageDirection.RECEIVED, text: messageText },
        },
      });
      const conversationId = result?.startCorrespondenceConversation?._id;
      if (!conversationId) return;
      isStarted.current = true;
      message.success('Conversation started', 2);
      onStarted(conversationId);
    } catch (startError) {
      message.error((startError as Error).message, 5);
    }
  };

  return (
    <>
      <Prompt
        when={!!messageText}
        message={() =>
          isStarted.current || 'The conversation has not been started. Leave without starting it?'
        }
      />
      <Select
        aria-label="Issue Category"
        showSearch
        optionFilterProp="label"
        placeholder="Issue category"
        style={{ width: '100%', marginBottom: 16 }}
        value={issueCategoryId}
        onChange={value => {
          setIssueCategoryId(value);
          setAnswers({});
          setShowMissing(false);
        }}
        options={(categoriesData?.correspondenceIssueCategories ?? [])
          .filter(category => category.isActive)
          .map(category => ({ value: category._id, label: category.name }))}
      />
      {active ? (
        <Alert
          type="warning"
          showIcon
          title={
            <>
              There is already an active conversation about this in {active.inboxName}:{' '}
              <Link to={paths.conversationPath(active.inboxId, active._id)}>
                {active.conversationNumber}
              </Link>
            </>
          }
          description="Add the message there, or close it before starting a new one."
        />
      ) : null}
      {loading ? <Spin /> : null}
      {error ? <Alert type="error" showIcon title={error.message} /> : null}
      {isReady && hasQuestions ? (
        <QuestionForm
          questions={questions}
          answers={answers}
          onChange={setAnswers}
          showMissing={showMissing}
        />
      ) : null}
      {isReady && !hasQuestions ? (
        <Input.TextArea
          aria-label="Message"
          dir="auto"
          className={scriptClass(text)}
          value={text}
          onChange={event => setText(event.target.value)}
          placeholder="What the person wrote or said"
          autoSize={{ minRows: 4, maxRows: 12 }}
          maxLength={MAX_CONVERSATION_MESSAGE_LENGTH}
        />
      ) : null}
      <div className="correspondence-step-actions" style={{ marginTop: 16 }}>
        <Button type="primary" disabled={!isReady} loading={starting} onClick={handleStart}>
          Start Conversation
        </Button>
      </div>
    </>
  );
};

export default QuestionsStep;
