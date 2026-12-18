import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Inspections. */
const InspectionsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Checks of a security booth or a security area against a checklist. When an inspection
        is planned, the checklist&apos;s items are copied into it as its findings. Later changes
        to the checklist do not change inspections already planned.
      </p>
      <p>
        An inspection goes <em>Planned</em> → <em>In progress</em> (each finding is marked
        Pass, Fail or Not applicable) → <em>Completed</em>. A planned or in-progress inspection
        can be <em>Cancelled</em>. A failed finding can be raised as an incident.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Inspection Checklists</strong>: what to check. Only active checklists
          can be used for new inspections.
        </li>
        <li>
          <strong>Setup › Security Booths</strong> and <strong>Setup › Security Areas</strong>:
          the places inspected. Inactive areas can not be picked.
        </li>
        <li>
          <strong>Event Management › Events</strong> (optional): to tie an inspection to an
          event.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Plan Inspection</strong>: pick the checklist, then give a title, the date,
          the inspector (a visitor, karkun or employee), and the booth, the area or both. An
          event is optional. Saving opens the inspection, numbered like SEC-INS-….
        </li>
        <li>
          On the inspection: <strong>Start</strong> it, record each finding, then{' '}
          <strong>Complete</strong> it once every finding has a result.
        </li>
        <li>
          The list shows open (planned or in progress) inspections at first. Use{' '}
          <strong>Filter</strong> to search by number or title, status, date, checklist, booth,
          area or event, or to show only inspections with a failed finding. The{' '}
          <strong>Failed</strong> column counts failed findings. Click an inspection&apos;s
          number to open it.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Inspections &amp; Drills</em> is needed to plan, carry out, cancel and raise
          incidents from inspections.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Inspection Checklists: the items each inspection checks.</li>
        <li>Setup › Security Booths and Setup › Security Areas: where it takes place.</li>
        <li>Event Management › Events: the event, if any.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: a failed finding raised as an
          incident becomes a <em>Procedure breach</em> incident at the inspected booth or area,
          and the incident links back to the inspection.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: inspections completed and those
          with failures in the chosen period, and a warning for inspections with a failed
          finding that has no incident raised.
        </li>
        <li>
          Setup › Inspection Checklists: a checklist used by any inspection can not be deleted,
          only made inactive.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default InspectionsHelp;
