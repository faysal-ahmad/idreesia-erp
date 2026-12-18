import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Drills → one drill. */
const DrillViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One drill that was held: its kind, time, place, coordinator, participants, duration,
        outcome and observations, the incidents raised from it, and its evidence files. A drill
        has no status; it can be edited at any time.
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
          <strong>Edit</strong>: change any of the drill&apos;s details. The time held can not
          be in the future.
        </li>
        <li>
          <strong>Raise Incident</strong>: name the problem the drill showed up, choose the
          severity and add details. A new incident is reported in the{' '}
          <em>Procedure breach</em> category, at the drill&apos;s time, event and area, and is
          listed under <strong>Incidents Raised</strong>. A drill can raise any number of
          incidents.
        </li>
        <li>
          <strong>Evidence</strong>: attach or delete files.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Inspections &amp; Drills</em> is needed for every change on it. The raised
          incidents are listed only if you can view incidents; otherwise only their count is
          shown.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Security Areas and Event Management › Events: where and for what.</li>
        <li>Setup › Incident Categories: the Procedure breach category.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: incidents raised here, which link
          back to this drill. Their actions are tracked on the incident.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: drills held, and the warning when
          no drill has been held for too long.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default DrillViewHelp;
