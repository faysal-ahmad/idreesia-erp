import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Pre-event Assessment. */
const RiskAssessmentHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        An event&apos;s risk assessment. Before the event, it is the list of risks that could
        come up at it, each rated and with its controls. These are risk-register risks whose
        event is this event.
      </p>
      <p>
        After the event, the same risks are set against what happened. Each incident at the
        event can be linked to the risk it is an occurrence of, which shows which incidents were
        foreseen and which were not.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Event Management › Events</strong>: the event being assessed.
        </li>
        <li>
          <strong>Setup › Security Areas</strong>: optional, to place each risk in an area.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>Choose the event at the top. The page shows nothing until an event is chosen.</li>
        <li>
          <strong>Add Risk</strong>: adds a risk to the register with this event already
          filled in. It is the same form as on the Risk Register.
        </li>
        <li>
          <strong>Copy From Event</strong>: copies another event&apos;s active risks into this
          one as new active risks, with their area, ratings, controls and owner, but without
          their reviews or next review date.
        </li>
        <li>
          The tiles count the event&apos;s risks and incidents, and split the incidents into:{' '}
          <em>Foreseen by These Risks</em> (linked to one of this event&apos;s risks),{' '}
          <em>Linked to Other Risks</em> (linked to an all-year risk or another event&apos;s) and{' '}
          <em>Not Foreseen</em> (linked to no risk). Restricted incidents are counted only if you
          can see restricted incidents.
        </li>
        <li>
          The table lists all of the event&apos;s risks, active and closed, with how many of the
          event&apos;s incidents are linked to each. Click a risk&apos;s number to open it.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Risks</em> is needed to add or copy risks.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Event Management › Events: the events to assess and to copy from.</li>
        <li>Incidents &amp; Quality › Risk Register: the event&apos;s risks.</li>
        <li>
          Incidents &amp; Quality › Incidents: the event&apos;s incidents and the risk each is
          linked to.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Risk Register</strong>: risks added or copied here
          are register risks for this event.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: the event&apos;s active risks
          can be picked as an incident&apos;s risk.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default RiskAssessmentHelp;
