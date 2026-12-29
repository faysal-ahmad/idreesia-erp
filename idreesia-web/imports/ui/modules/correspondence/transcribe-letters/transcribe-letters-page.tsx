import React, { useState } from 'react';
import { type RouteComponentProps } from 'react-router';
import { Button, Empty, Steps } from 'antd';
import { message } from '/imports/ui/antd-feedback';

import { ModuleNames } from 'meteor/idreesia-common/constants';
import { useBreadcrumbs } from 'meteor/idreesia-common/hooks/common';

import PersonStep from '../common/person-step';
import useCorrespondenceAccess from '../common/use-correspondence-access';
import SubModuleNames from '../submodule-names';
import { default as paths } from '../submodule-paths';
import CustomerPanel, { type Customer } from '../conversations/customer-panel';
import LetterStep from './letter-step';

/** Starts a conversation from a letter: who sent it, and what it says. */
const TranscribeLettersPage = ({ history }: RouteComponentProps) => {
  const { canTranscribe, canEditPeople } = useCorrespondenceAccess();
  const [person, setPerson] = useState<Customer | null>(null);
  useBreadcrumbs([ModuleNames.correspondence, SubModuleNames.transcribeLetters]);

  const goToList = () => history.push(paths.conversationsPath);

  if (!canTranscribe) {
    return (
      <Empty description="You can't transcribe letters">
        <Button onClick={goToList}>Back to the List</Button>
      </Empty>
    );
  }

  return (
    <div className="correspondence-new">
      <Steps
        size="small"
        current={person ? 1 : 0}
        items={['Person', 'Letter'].map(title => ({ title }))}
      />
      {person ? (
        <>
          <div className="correspondence-new-person">
            <CustomerPanel customer={person} canEdit={canEditPeople} onSaved={setPerson} />
          </div>
          <LetterStep
            key={person._id}
            customerId={person._id}
            onCreated={conversationId => {
              message.success('Conversation created', 2);
              history.push(paths.conversationPath(conversationId));
            }}
          />
        </>
      ) : (
        <PersonStep onPicked={setPerson} />
      )}
      <div className="correspondence-new-footer">
        {person ? (
          <Button type="link" onClick={() => setPerson(null)}>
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

export default TranscribeLettersPage;
