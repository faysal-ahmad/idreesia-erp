import React, { useEffect, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Empty, Spin, Steps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import ConversationStep, { type ActiveConversation } from '../common/conversation-step';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import { CORRESPONDENCE_ACTIVE_CONVERSATIONS } from '../conversations/gql';
import PersonPanel from '../conversations/person-panel';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import CategoriesStep from './categories-step';
import NoteStep from './note-step';
import PeopleStep, { type CallPeople } from './people-step';
import QuestionsStep from './questions-step';

type Step = 'people' | 'conversation' | 'note' | 'categories' | 'questions';

const TITLES: Record<Step, string> = {
  people: 'People',
  conversation: 'Conversation',
  note: 'Note',
  categories: 'Issue Categories',
  questions: 'Questions',
};
const NEW_STEPS: Step[] = ['people', 'conversation', 'categories', 'questions'];
const NOTE_STEPS: Step[] = ['people', 'conversation', 'note'];

interface CallStepsProps {
  people: CallPeople;
  step: Step;
  onStep: (step: Step) => void;
  onDone: (conversationId: string, text: string) => void;
}

/** Where the call goes, and what it was about. All stay filled in when going back. */
const CallSteps = ({ people, step, onStep, onDone }: CallStepsProps) => {
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [noteOn, setNoteOn] = useState<ActiveConversation | null>(null);
  const { data, loading, error } = useQuery(CORRESPONDENCE_ACTIVE_CONVERSATIONS, {
    variables: { personWithIssueId: people.personWithIssue._id },
    fetchPolicy: 'network-only',
  });
  const conversations = data?.correspondenceActiveConversations ?? [];

  // Without active conversations there is nothing to choose: it is a new one.
  const hasChoice = conversations.length > 0;
  const isSkipped = step === 'conversation' && !!data && !hasChoice;
  useEffect(() => {
    if (isSkipped) onStep('categories');
  }, [isSkipped, onStep]);

  if (loading && !data) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error.message} />;

  const show = (name: Step) => ({ display: step === name ? undefined : 'none' });

  return (
    <>
      <div style={show('conversation')}>
        <ConversationStep
          conversations={conversations}
          onNew={() => onStep('categories')}
          onAddNote={conversation => {
            setNoteOn(conversation);
            onStep('note');
          }}
        />
      </div>
      {noteOn ? (
        <div style={show('note')}>
          <NoteStep
            key={noteOn._id}
            conversation={noteOn}
            personReportingId={people.personReporting._id}
            onBack={() => onStep('conversation')}
            onAdded={conversationId => onDone(conversationId, 'Note added')}
          />
        </div>
      ) : null}
      <div style={show('categories')}>
        <CategoriesStep
          categoryIds={categoryIds}
          onChange={setCategoryIds}
          onBack={hasChoice ? () => onStep('conversation') : undefined}
          onNext={() => onStep('questions')}
        />
      </div>
      <div style={show('questions')}>
        <QuestionsStep
          people={people}
          categoryIds={categoryIds}
          onBack={() => onStep('categories')}
          onLogged={conversationId => onDone(conversationId, 'Call logged')}
        />
      </div>
    </>
  );
};

/** Logs a call: who called and for whom, and then a new conversation or a note on an active one. */
const LogCallPage = ({ history }: RouteComponentProps) => {
  const { canCorrespond, canEditPeople } = useCorrespondenceAccess();
  const [step, setStep] = useState<Step>('people');
  const [people, setPeople] = useState<CallPeople | null>(null);
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.logCall]);

  const goToList = () => history.push(paths.conversationsPath);

  if (!canCorrespond) {
    return (
      <Empty description="You can't log calls">
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  const steps = step === 'note' ? NOTE_STEPS : NEW_STEPS;
  const isForSomeoneElse = people && people.personWithIssue._id !== people.personReporting._id;

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={steps.indexOf(step)}
        items={steps.map(name => ({ title: TITLES[name] }))}
      />
      {people ? (
        <>
          <div className="correspondence-new-people">
            <PersonPanel
              person={people.personWithIssue}
              canEdit={canEditPeople}
              title={isForSomeoneElse ? 'Person with the Issue' : 'Caller'}
              onSaved={person =>
                setPeople({
                  ...people,
                  personWithIssue: person,
                  personReporting: isForSomeoneElse ? people.personReporting : person,
                })
              }
            />
            {isForSomeoneElse ? (
              <PersonPanel
                person={people.personReporting}
                canEdit={canEditPeople}
                title="Caller"
                note={people.relationship}
                onSaved={person => setPeople({ ...people, personReporting: person })}
              />
            ) : null}
          </div>
          <CallSteps
            people={people}
            step={step}
            onStep={setStep}
            onDone={(conversationId, text) => {
              message.success(text, 2);
              history.push(paths.conversationPath(conversationId));
            }}
          />
        </>
      ) : (
        <PeopleStep
          onDone={picked => {
            setPeople(picked);
            setStep('conversation');
          }}
        />
      )}
      <div className="correspondence-new-footer">
        <Button onClick={goToList}>Cancel</Button>
      </div>
    </div>
  );
};

export default LogCallPage;
