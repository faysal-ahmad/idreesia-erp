import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Risk Register. */
const RisksHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The security risk register: what could go wrong, how badly, and what is done about it.
      </p>
      <p>
        Each risk is rated for <strong>likelihood</strong> (1 Rare to 5 Almost certain) and{' '}
        <strong>impact</strong> (1 Negligible to 5 Severe). The score is likelihood × impact
        (1 to 25), and gives the level: <em>Low</em> up to 4, <em>Medium</em> 5 to 9,{' '}
        <em>High</em> 10 to 16 and <em>Critical</em> 17 to 25. The <strong>controls</strong> are
        what is in place, or planned, to reduce the risk. The optional <strong>residual</strong>{' '}
        rating is the same rating with the controls in place.
      </p>
      <p>
        A risk with an event belongs to that event&apos;s pre-event assessment. A risk without
        an event applies all year. A risk stays <em>Active</em>, and is reviewed from time to
        time, until it is <em>Closed</em> with a reason. A closed risk can be reopened.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Event Management › Events</strong>: the events a risk can belong to.
        </li>
        <li>
          <strong>Setup › Security Areas</strong>: the areas a risk can be placed in. Only active
          areas can be picked.
        </li>
      </ul>
      <p>Both are optional on a risk.</p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Add Risk</strong>: give the risk, a description, the event (leave empty for
          all year), the area, the likelihood and impact, the controls (one per line), the
          residual likelihood and impact (both or neither), the owner (a visitor, karkun or
          employee) and the next review date. Saving gives it a number and opens it.
        </li>
        <li>
          The list shows newest first. <strong>Level</strong> and <strong>Residual</strong> show
          each level with its score. A <strong>Next Review</strong> date in red has passed.
        </li>
        <li>
          <strong>Filter</strong> by number or title, status, level, event, area, or only risks
          overdue for review. The list starts on active risks. The level filter uses the rating
          before controls. Click a risk&apos;s number to open it.
        </li>
        <li>
          <em>View Risks, Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Risks</em> lets you see it and is needed to add, change, review, close or
          reopen risks.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Event Management › Events: the event a risk belongs to.</li>
        <li>Setup › Security Areas: where a risk is.</li>
        <li>People (visitors, karkuns and employees): the risk owner.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: an incident&apos;s{' '}
          <em>Risk</em> field links it to the active risk it is an occurrence of, picked from the
          incident&apos;s event&apos;s risks and the all-year risks.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Pre-event Assessment</strong>: an event&apos;s
          risks, set against the incidents that happened at it.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: active risks, how many are at
          each level, and how many are overdue for review.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default RisksHelp;
