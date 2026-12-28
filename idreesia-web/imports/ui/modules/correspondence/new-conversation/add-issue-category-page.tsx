import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useMutation, useQuery } from '@apollo/client/react';
import { Button, Empty, Spin } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { ConversationStatus } from 'meteor/idreesia-common/constants/correspondence';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import IssueQuestions, { type NewThreads } from '../common/issue-questions';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import CustomerPanel from '../conversations/customer-panel';
import { CORRESPONDENCE_CONVERSATION } from '../conversations/gql';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { ADD_CORRESPONDENCE_THREADS } from './gql';

type Props = RouteComponentProps<{ inboxId?: string; conversationId: string }>;

/** Adds what else the person got in touch about to their active conversation. */
const AddIssueCategoryPage = ({ match, history }: Props) => {
  const { inboxId, conversationId } = match.params;
  const { inboxes } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const inbox = inboxes.find(item => item._id === inboxId);
  const { data, loading, refetch } = useQuery(CORRESPONDENCE_CONVERSATION, {
    variables: { _id: conversationId },
    fetchPolicy: 'cache-and-network',
  });
  const conversation = data?.correspondenceConversationById;
  const [isChoosingInboxes, setIsChoosingInboxes] = useState(false);
  const [addThreads] = useMutation(ADD_CORRESPONDENCE_THREADS);
  useDynamicBreadcrumbs([
    ModuleNames.correspondence,
    inboxId ? (inbox?.name ?? 'Inbox') : SubModuleNames.conversations,
    conversation?.conversationNumber ?? 'Conversation',
    'Add Issue Category',
  ]);

  const goBack = () => history.push(paths.conversationPath(conversationId, inboxId));

  if (loading && !data) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!canManageConversations || conversation?.status !== ConversationStatus.ACTIVE) {
    return (
      <Empty description="Issue categories can't be added here">
        <Button onClick={goBack}>Back to the Conversation</Button>
      </Empty>
    );
  }

  const handleSubmit = async (newThreads: NewThreads) => {
    try {
      const { data: result } = await addThreads({
        variables: { conversationId, ...newThreads },
      });
      const added = result?.addCorrespondenceThreads?.threads.find(
        thread => thread.issueCategoryId === newThreads.threads[0].issueCategoryId
      );
      if (!added) throw new Error('The issue category could not be added.');
      return paths.threadPath(conversationId, added._id, inboxId);
    } catch (error) {
      // Someone else may have added it, or closed the conversation.
      refetch().catch(() => undefined);
      throw error;
    }
  };

  return (
    <div className="correspondence-new">
      {conversation.customer ? (
        <div className="correspondence-new-person">
          <CustomerPanel customer={conversation.customer} canEdit />
        </div>
      ) : null}
      <IssueQuestions
        isChoosingInboxes={isChoosingInboxes}
        onChoosingInboxes={setIsChoosingInboxes}
        browsedInboxId={inboxId}
        existingCategoryIds={conversation.threads.flatMap(thread =>
          thread.issueCategory ? [thread.issueCategory._id] : []
        )}
        earlierAnswers={conversation.questionnaireAnswers}
        submitLabel="Add Issue Category"
        leaveMessage="The issue category has not been added. Leave without adding it?"
        onSubmit={handleSubmit}
        onSubmitted={path => {
          message.success('Issue category added', 2);
          history.push(path);
        }}
      />
      <div className="correspondence-new-footer">
        <span />
        <Button onClick={goBack}>Cancel</Button>
      </div>
    </div>
  );
};

export default AddIssueCategoryPage;
