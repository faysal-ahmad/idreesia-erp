import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { Button, Empty, Spin, Steps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import useCorrespondenceAccess from '../common/use-correspondence-access';
import useInboxes from '../common/use-inboxes';
import CustomerPanel, { type Customer } from '../conversations/customer-panel';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import ConversationsStep from './conversations-step';
import PersonStep from './person-step';
import QuestionsStep from './questions-step';

const PERSON = 0;
const CONVERSATIONS = 1;
const QUESTIONS = 2;
const INBOXES = 3;

/**
 * Logs a conversation: who it is with, their conversations, what it is about,
 * and the inboxes it goes to.
 */
const NewConversationPage = ({ history }: RouteComponentProps) => {
  const { inboxes, loading } = useInboxes();
  const { canManageConversations } = useCorrespondenceAccess();
  const [step, setStep] = useState(PERSON);
  const [person, setPerson] = useState<Customer | null>(null);
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.conversations, 'New Conversation']);

  const goToList = () => history.push(paths.allConversationsPath);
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
  const hasInbox = inboxes.some(inbox => inbox.isActive);
  if (!hasInbox || !canManageConversations) {
    return (
      <Empty
        description={
          canManageConversations
            ? 'There is no active inbox to send conversations to'
            : "You can't start conversations"
        }
      >
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={step}
        items={['Person', 'Conversations', 'Questions', 'Inbox'].map(title => ({ title }))}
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
        <ConversationsStep personId={person._id} onNew={() => setStep(QUESTIONS)} />
      ) : null}
      {step >= QUESTIONS && person ? (
        <QuestionsStep
          personId={person._id}
          isChoosingInboxes={step === INBOXES}
          onChoosingInboxes={isChoosing => setStep(isChoosing ? INBOXES : QUESTIONS)}
          onStarted={path => {
            message.success('Conversation started', 2);
            history.push(path);
          }}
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
        <Button onClick={goToList}>Cancel</Button>
      </div>
    </div>
  );
};

export default NewConversationPage;
