import React from 'react';

import { otherReporter, relationshipName } from './display';
import PersonPanel, { type Person } from './person-panel';
import ProfileLinks from './profile-links';
import type { TimelineEntry } from './timeline';

interface Props {
  conversation: {
    personWithIssue?: Person | null;
    personReporting?: Person | null;
    relationship?: { relationship: string; description?: string | null } | null;
  };
  canEdit: boolean;
  /** The profile questionnaires filled in for the conversation, about either person. */
  profiles?: TimelineEntry[];
}

/** The person of a conversation, or both when it was reported on someone's behalf. */
const PeoplePanels = ({ conversation, canEdit, profiles = [] }: Props) => {
  const { personWithIssue, relationship } = conversation;
  const reporter = otherReporter(conversation);
  return (
    <>
      {personWithIssue ? (
        <PersonPanel
          person={personWithIssue}
          canEdit={canEdit}
          title={reporter ? 'Person with the Issue' : undefined}
        >
          <ProfileLinks profiles={profiles.filter(entry => !entry.aboutPersonName)} />
        </PersonPanel>
      ) : null}
      {reporter ? (
        <PersonPanel
          person={reporter}
          canEdit={canEdit}
          title="Reported By"
          note={relationship ? relationshipName(relationship) : undefined}
        >
          <ProfileLinks profiles={profiles.filter(entry => entry.aboutPersonName)} />
        </PersonPanel>
      ) : null}
    </>
  );
};

export default PeoplePanels;
