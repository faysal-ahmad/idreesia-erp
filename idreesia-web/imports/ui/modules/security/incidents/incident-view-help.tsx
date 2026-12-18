import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Incidents → one incident. */
const IncidentViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One security incident: what happened and where, the people involved, a timeline, the
        investigation, the corrective actions, their verification, and evidence files. The
        steps at the top show where it stands.
      </p>
      <p>
        <em>Reported</em> → <em>Investigating</em> → <em>Action planned</em> →{' '}
        <em>Implemented</em> → <em>Verified</em> → <em>Closed</em>. It can also be{' '}
        <em>Cancelled</em> at any point before it is closed.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Incident Categories</strong> and{' '}
          <strong>Setup › Security Areas</strong>: needed to edit the incident&apos;s details.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Start Investigation</strong> (while <em>Reported</em>): takes the incident up.
        </li>
        <li>
          <strong>Edit Investigation</strong>: the investigator, findings, root cause, kind of
          cause and contributing factors. <strong>Add Action</strong>: a containment, corrective
          or preventive action, with an owner and a due date. Both can be changed until the
          incident is implemented. A completed action can not be changed or removed.
        </li>
        <li>
          <strong>Actions Planned</strong>: needs the root cause and at least one action. Then{' '}
          <strong>Mark done</strong> each action with the date done and remarks.
        </li>
        <li>
          <strong>Implemented</strong>: once every action is done. <strong>Verify</strong>: say
          whether the actions worked. Effective makes it <em>Verified</em>. Not effective
          (with the reason) sends it back to <em>Action planned</em> to add or redo actions.
        </li>
        <li>
          <strong>Close</strong>: a verified incident. <strong>Close Without Action</strong>:
          while <em>Reported</em> or <em>Investigating</em> with no actions, saying why none is
          needed. <strong>Cancel Incident</strong>: any time before it is closed, with an
          optional reason. <strong>Reopen</strong>: a closed incident goes back to{' '}
          <em>Investigating</em>; the reason is kept under <em>Reopened</em>.
        </li>
        <li>
          While it is not closed or cancelled: <strong>Edit</strong> the details,{' '}
          <strong>Add Person</strong> or change the people involved, add to the{' '}
          <strong>Timeline</strong> (entries can not be changed later), and add or delete{' '}
          <strong>Evidence</strong> files. Once closed or cancelled, none of these can change.
        </li>
        <li>
          <strong>Ban / Watch</strong> next to a person starts a ban / watch list entry for
          them, linked to this incident.
        </li>
        <li>
          <em>View Incidents</em> lets you see this page. <em>Report Incidents</em> also lets you
          add to the timeline and add evidence. <em>Manage Incidents</em> is needed for every
          other change, including deleting evidence. <em>Manage Ban / Watch List</em> is needed
          for Ban / Watch. Only users with <em>View Restricted Incidents</em> can see a
          restricted incident or change whether it is restricted.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Incident Categories, Setup › Security Areas and Setup › Security Booths.</li>
        <li>Event Management › Events: the event it happened at.</li>
        <li>
          Incidents &amp; Quality › Risk Register: the risk it is an occurrence of. ›
          Inspections or › Drills: where it came from, if raised there.
        </li>
        <li>
          People on record (visitors, karkuns and employees): the people involved, the
          investigator and action owners.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: counts, time to take up and close,
          overdue actions and actions by owner.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Event Incident Report</strong>: the event&apos;s
          figures.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Ban / Watch List</strong> and ›{' '}
          <strong>Risk Register</strong>: the entries and risks linked to this incident.
        </li>
        <li>
          A visitor&apos;s <strong>Incidents</strong> tab (Visitors › open a visitor), when they
          are named here.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default IncidentViewHelp;
