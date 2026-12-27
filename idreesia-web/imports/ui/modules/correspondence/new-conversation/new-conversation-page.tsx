import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { Button, Empty, Spin, Steps } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useDynamicBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import CustomerPanel, { type Customer } from '../conversations/customer-panel';
import { default as paths } from '../submodule-paths';
import ConversationsStep from './conversations-step';
import PersonStep from './person-step';
import QuestionsStep from './questions-step';

const PERSON = 0;
const CONVERSATIONS = 1;
const QUESTIONS = 2;

/** Logs a conversation: who it is with, their conversations, and what it is about. */
const NewConversationPage = ({ match, history }: RouteComponentProps<{ inboxId: string }>) => {
  const { inboxId } = match.params;
  const { inboxes, loading } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const inbox = inboxes.find(item => item._id === inboxId);
  const [step, setStep] = useState(PERSON);
  const [person, setPerson] = useState<Customer | null>(null);
  useDynamicBreadcrumbs([ModuleNames.correspondence, inbox?.name ?? 'Inbox', 'New Conversation']);

  const goToInbox = () => history.push(paths.inboxPath(inboxId));
  const pick = (nextStep: number) => (picked: Customer) => {
    setPerson(picked);
    setStep(nextStep);
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (!inbox?.isActive || !canManageConversations) {
    return (
      <Empty description="Conversations can't be started here">
        <Button onClick={goToInbox}>Back to the Inbox</Button>
      </Empty>
    );
  }

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={step}
        items={[{ title: 'Person' }, { title: 'Conversations' }, { title: 'Questions' }]}
      />
      {person ? (
        <div className="correspondence-new-person">
          <CustomerPanel customer={person} canEdit onSaved={setPerson} />
        </div>
      ) : null}
      {step === PERSON ? (
        <PersonStep onFound={pick(CONVERSATIONS)} onAdded={pick(QUESTIONS)} />
      ) : null}
      {step === CONVERSATIONS && person ? (
        <ConversationsStep
          personId={person._id}
          inboxId={inboxId}
          onNew={() => setStep(QUESTIONS)}
        />
      ) : null}
      {step === QUESTIONS && person ? (
        <QuestionsStep
          inboxId={inboxId}
          personId={person._id}
          onStarted={conversationId =>
            history.push(paths.conversationPath(inboxId, conversationId))
          }
        />
      ) : null}
      <div className="correspondence-new-footer">
        {person ? (
          <Button
            type="link"
            onClick={() => {
              setPerson(null);
              setStep(PERSON);
            }}
          >
            Find Someone Else
          </Button>
        ) : (
          <span />
        )}
        <Button onClick={goToInbox}>Cancel</Button>
      </div>
    </div>
  );
};

export default NewConversationPage;
