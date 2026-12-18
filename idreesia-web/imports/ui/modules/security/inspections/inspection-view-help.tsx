import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Inspections → one inspection. */
const InspectionViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One inspection of a booth or area: its details, its findings (the checklist&apos;s
        items, copied when it was planned), the incidents raised from failed findings, and its
        evidence files.
      </p>
      <p>
        It goes <em>Planned</em> → <em>In progress</em> → <em>Completed</em>, or is{' '}
        <em>Cancelled</em> before it is completed.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Incident Categories</strong>: incidents raised here go in the{' '}
          <em>Procedure breach</em> category, which must stay active.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Edit</strong> (while planned or in progress): change the title, date,
          inspector, booth, area or event. The checklist can not be changed.
        </li>
        <li>
          <strong>Start</strong>: moves a planned inspection to in progress.
        </li>
        <li>
          <strong>Record</strong> (while in progress): set a finding&apos;s result (Pass, Fail or
          Not applicable) and notes. A finding with an incident raised stays Fail.
        </li>
        <li>
          <strong>Complete</strong>: only once every finding has a result. After this, findings
          can no longer be changed.
        </li>
        <li>
          <strong>Cancel Inspection</strong> (while planned or in progress): needs a reason.
        </li>
        <li>
          <strong>Raise Incident</strong>: on a failed finding with no incident yet, while in
          progress or after completion. Choose the severity and describe what was found. A
          new incident is reported in the <em>Procedure breach</em> category, at this
          inspection&apos;s booth, area and event, and its number shows in the{' '}
          <strong>Incident</strong> column. One incident per finding.
        </li>
        <li>
          <strong>Evidence</strong>: attach or delete files, unless the inspection is cancelled.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Inspections &amp; Drills</em> is needed for every change on it. The incident
          number is shown, and opens the incident, only if you can view incidents.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Inspection Checklists: where the findings came from.</li>
        <li>Setup › Security Booths, Setup › Security Areas and Event Management › Events.</li>
        <li>Setup › Incident Categories: the Procedure breach category.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: incidents raised here, which link
          back to this inspection. Their actions are tracked on the incident.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: completed inspections, those with
          failures, and the warning for failed findings with no incident raised.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default InspectionViewHelp;
