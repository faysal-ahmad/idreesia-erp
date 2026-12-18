import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Risk Register → one risk. */
const RiskViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One risk on the register: what it is, where it applies (an event, or all year), its
        rating and controls, its reviews, and the incidents linked to it.
      </p>
      <p>
        The level comes from likelihood × impact (1 to 25): <em>Low</em> up to 4,{' '}
        <em>Medium</em> 5 to 9, <em>High</em> 10 to 16, <em>Critical</em> 17 to 25. The
        residual rating is the same rating with the controls in place. A risk is{' '}
        <em>Active</em> until it is <em>Closed</em> with a reason, and can be reopened.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Event Management › Events</strong> and <strong>Setup › Security Areas</strong>:
          the event and area a risk can have. Both are optional.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          While <em>Active</em>: <strong>Edit</strong> any of the risk&apos;s details, ratings,
          controls, owner or next review date.
        </li>
        <li>
          <strong>Record Review</strong>: add notes on whether the rating still holds and the
          controls work, and set the next review date (not in the past). Leaving the date empty
          clears it. Each review is kept, with who made it and when.
        </li>
        <li>
          <strong>Close Risk</strong>: when the risk no longer applies, with the reason. A closed
          risk can not be changed or reviewed, and can no longer be picked on new incidents.
          Incidents already linked to it keep it.
        </li>
        <li>
          <strong>Reopen</strong>: makes a closed risk active again and clears the closing
          details.
        </li>
        <li>
          <strong>Next review</strong> is shown in red, marked overdue, once its date has passed.
        </li>
        <li>
          <strong>Incidents</strong>: the incidents linked to this risk, latest first. It is
          shown only if you can see incidents, and restricted incidents only if you can see
          restricted incidents.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Risks</em> is needed for every change on it.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Event Management › Events and Setup › Security Areas: where the risk applies.</li>
        <li>People (visitors, karkuns and employees): the risk owner.</li>
        <li>
          Incidents &amp; Quality › Incidents: the incidents whose <em>Risk</em> is this risk.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: only active risks can be picked
          as an incident&apos;s risk.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Pre-event Assessment</strong>: the risk&apos;s
          rating, controls and status, for its event. Only active risks are copied to another
          event.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong> and the Risk Register&apos;s
          overdue filter: the risk&apos;s level, status and next review date.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default RiskViewHelp;
