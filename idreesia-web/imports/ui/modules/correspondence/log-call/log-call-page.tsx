import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Button, Empty, Steps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import PersonStep from '../common/person-step';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import CustomerPanel, { type Customer } from '../conversations/customer-panel';
import { CORRESPONDENCE_CUSTOMER_CONVERSATIONS } from '../conversations/gql';
import CategoriesStep, { hasIssueCategory } from './categories-step';
import QuestionsStep from './questions-step';

const PERSON = 0;
const CATEGORIES = 1;
const QUESTIONS = 2;

interface CallStepsProps {
  person: Customer;
  step: number;
  onStep: (step: number) => void;
  onLogged: (conversationIds: string[]) => void;
}

/** What the call is about, and the questions. Both stay filled in when going back. */
const CallSteps = ({ person, step, onStep, onLogged }: CallStepsProps) => {
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const { data, loading, error, refetch } = useQuery(CORRESPONDENCE_CUSTOMER_CONVERSATIONS, {
    variables: { customerId: person._id },
    fetchPolicy: 'network-only',
  });
  // A call is logged by issue category, so not on what was started from a letter.
  const conversations = (data?.correspondenceCustomerConversations ?? []).filter(hasIssueCategory);

  return (
    <>
      <div style={{ display: step === CATEGORIES ? undefined : 'none' }}>
        <CategoriesStep
          conversations={conversations}
          loading={loading && !data}
          error={error?.message}
          categoryIds={categoryIds}
          onChange={setCategoryIds}
          onNext={() => onStep(QUESTIONS)}
        />
      </div>
      <div style={{ display: step === QUESTIONS ? undefined : 'none' }}>
        <QuestionsStep
          person={person}
          conversations={conversations}
          categoryIds={categoryIds}
          onAddCategory={categoryId => setCategoryIds(current => [...current, categoryId])}
          onBack={() => onStep(CATEGORIES)}
          onRefused={() => {
            refetch().catch(() => undefined);
          }}
          onLogged={onLogged}
        />
      </div>
    </>
  );
};

/** Logs a call: who called, what it is about, and what they said. */
const LogCallPage = ({ history }: RouteComponentProps) => {
  const { canCorrespond, canEditPeople } = useCorrespondenceAccess();
  const [step, setStep] = useState(PERSON);
  const [person, setPerson] = useState<Customer | null>(null);
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.logCall]);

  const goToList = () => history.push(paths.conversationsPath);
  const pick = (picked: Customer) => {
    setPerson(picked);
    setStep(CATEGORIES);
  };

  if (!canCorrespond) {
    return (
      <Empty description="You can't log calls">
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={step}
        items={['Person', 'Issue Categories', 'Questions'].map(title => ({ title }))}
      />
      {person ? (
        <>
          <div className="correspondence-new-person">
            <CustomerPanel customer={person} canEdit={canEditPeople} onSaved={setPerson} />
          </div>
          <CallSteps
            key={person._id}
            person={person}
            step={step}
            onStep={setStep}
            onLogged={conversationIds => {
              message.success('Call logged', 2);
              if (conversationIds.length === 1)
                history.push(paths.conversationPath(conversationIds[0]));
              else goToList();
            }}
          />
        </>
      ) : (
        <PersonStep onPicked={pick} />
      )}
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

export default LogCallPage;
