import React, { useEffect, useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { Alert, Button, Empty, Spin, Steps } from 'antd';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import ConversationStep, { type ActiveConversation } from '../common/conversation-step';
import PersonStep from '../common/person-step';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import { CORRESPONDENCE_ACTIVE_CONVERSATIONS } from '../conversations/gql';
import PersonPanel, { type Person } from '../conversations/person-panel';
import LetterStep from './letter-step';

const PERSON = 0;
const CONVERSATION = 1;
const LETTER = 2;

interface LetterStepsProps {
  personId: string;
  step: number;
  onStep: (step: number) => void;
  onSaved: (conversationId: string) => void;
}

/** Where the letter goes, and what it says, which stays when going back. */
const LetterSteps = ({ personId, step, onStep, onSaved }: LetterStepsProps) => {
  const [noteOn, setNoteOn] = useState<ActiveConversation | null>(null);
  const { data, loading, error } = useQuery(CORRESPONDENCE_ACTIVE_CONVERSATIONS, {
    variables: { personWithIssueId: personId },
    fetchPolicy: 'network-only',
  });
  const conversations = data?.correspondenceActiveConversations ?? [];

  // Without active conversations there is nothing to choose: it is a new one.
  const hasChoice = conversations.length > 0;
  const isChoosing = step === CONVERSATION;
  const isSkipped = isChoosing && !!data && !hasChoice;
  useEffect(() => {
    if (isSkipped) onStep(LETTER);
  }, [isSkipped, onStep]);

  if (loading && !data) return <Spin />;
  if (error) return <Alert type="error" showIcon title={error.message} />;

  const pick = (conversation: ActiveConversation | null) => {
    setNoteOn(conversation);
    onStep(LETTER);
  };

  return (
    <>
      <div style={{ display: isChoosing ? undefined : 'none' }}>
        <ConversationStep conversations={conversations} onNew={() => pick(null)} onAddNote={pick} />
      </div>
      <div style={{ display: isChoosing ? 'none' : undefined }}>
        <LetterStep
          personId={personId}
          noteOn={noteOn}
          onBack={hasChoice ? () => onStep(CONVERSATION) : undefined}
          onSaved={onSaved}
        />
      </div>
    </>
  );
};

/** Records a letter: who sent it, and then a new conversation or a note on an active one. */
const LogLetterPage = ({ history }: RouteComponentProps) => {
  const { canLogLetters, canEditPeople } = useCorrespondenceAccess();
  const [person, setPerson] = useState<Person | null>(null);
  const [step, setStep] = useState(PERSON);
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.logLetter]);

  const goToList = () => history.push(paths.conversationsPath);

  if (!canLogLetters) {
    return (
      <Empty description="You can't log letters">
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={step}
        items={['Person', 'Conversation', 'Letter'].map(title => ({ title }))}
      />
      {person ? (
        <>
          <div className="correspondence-new-people">
            <PersonPanel person={person} canEdit={canEditPeople} onSaved={setPerson} />
          </div>
          <LetterSteps
            key={person._id}
            personId={person._id}
            step={step}
            onStep={setStep}
            onSaved={conversationId => history.push(paths.conversationPath(conversationId))}
          />
        </>
      ) : (
        <PersonStep
          onPicked={picked => {
            setPerson(picked);
            setStep(CONVERSATION);
          }}
        />
      )}
      <div className="correspondence-new-footer">
        <Button onClick={goToList}>Cancel</Button>
      </div>
    </div>
  );
};

export default LogLetterPage;
