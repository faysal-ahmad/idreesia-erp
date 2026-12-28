import React from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client/react';
import { Alert } from 'antd';

import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';

import IssueQuestions, { type NewThreads } from '../common/issue-questions';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from '../conversations/gql';
import { default as paths } from '../submodule-paths';
import { START_CORRESPONDENCE_CONVERSATION } from './gql';

interface Props {
  personId: string;
  isChoosingInboxes: boolean;
  onChoosingInboxes: (isChoosing: boolean) => void;
  onStarted: (path: string) => void;
}

/**
 * The last two steps: asks what the person got in touch about, and which
 * inboxes it goes to. Then starts the conversation.
 */
const QuestionsStep = ({
  personId,
  isChoosingInboxes,
  onChoosingInboxes,
  onStarted,
}: Props) => {
  const [startConversation] = useMutation(START_CORRESPONDENCE_CONVERSATION);
  const { data, refetch } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId: personId, issueCategoryId: null },
    fetchPolicy: 'cache-and-network',
  });
  // Someone else may have started one in the meantime.
  const active = (data?.correspondenceCustomerConversations ?? []).find(
    item => item.status === ConversationStatus.ACTIVE
  );

  const handleSubmit = async (newThreads: NewThreads) => {
    try {
      const { data: result } = await startConversation({
        variables: { customerId: personId, ...newThreads },
      });
      const conversationId = result?.startCorrespondenceConversation?._id;
      if (!conversationId) throw new Error('The conversation could not be started.');
      return paths.conversationPath(conversationId);
    } catch (error) {
      refetch().catch(() => undefined);
      throw error;
    }
  };

  return (
    <>
      {active ? (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          title={
            <>
              This person already has an active conversation:{' '}
              <Link to={paths.conversationPath(active._id)}>{active.conversationNumber}</Link>
            </>
          }
          description="Add the issue categories there instead."
        />
      ) : null}
      <IssueQuestions
        isChoosingInboxes={isChoosingInboxes}
        onChoosingInboxes={onChoosingInboxes}
        submitLabel="Start Conversation"
        leaveMessage="The conversation has not been started. Leave without starting it?"
        disabled={!!active}
        onSubmit={handleSubmit}
        onSubmitted={onStarted}
      />
    </>
  );
};

export default QuestionsStep;
