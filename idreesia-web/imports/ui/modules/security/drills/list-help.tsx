import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Drills. */
const DrillsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        A record of each evacuation, fire, lockdown, medical emergency or other drill: when and
        where it was held, who coordinated it, how it went, and what was seen.
      </p>
      <p>
        A drill is recorded after it has been held; it has no planned stage. A problem a drill
        shows up is raised as an incident, and fixed through that incident&apos;s actions.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Security Areas</strong> (optional): where the drill was held. Inactive
          areas can not be picked.
        </li>
        <li>
          <strong>Event Management › Events</strong> (optional): to tie a drill to an event.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Record Drill</strong>: choose the kind, give a title and when it was held (not
          in the future), and the outcome (Satisfactory, Needs improvement or Failed).
          Optionally add the event, area, coordinator (a visitor, karkun or employee), number of
          participants, duration and observations. Saving opens the drill, numbered like
          SEC-DRL-….
        </li>
        <li>
          <strong>Filter</strong> the list by number or title, kind, outcome, date held, event or
          area. The <strong>Incidents</strong> column counts incidents raised from each drill.
          Click a drill&apos;s number to open it.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Inspections &amp; Drills</em> is needed to record and edit drills and raise
          incidents from them.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Security Areas and Event Management › Events: where and for what.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: incidents raised from a drill
          are <em>Procedure breach</em> incidents that link back to the drill.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: drills held in the chosen period,
          and a warning when no drill has been held for longer than the drill interval set in
          the dashboard&apos;s settings.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default DrillsHelp;
