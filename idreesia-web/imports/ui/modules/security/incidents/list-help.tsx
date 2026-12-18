import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Incidents (the incident list). */
const IncidentsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Every security incident reported, and where each one stands. An incident records what
        happened, when and where, who was involved, the investigation, and the corrective
        actions taken so it does not happen again.
      </p>
      <p>
        Each incident gets a number like <em>SEC-INC-2026-0007</em>, counted from the year it
        happened. It moves through <em>Reported</em>, <em>Investigating</em>,{' '}
        <em>Action planned</em>, <em>Implemented</em>, <em>Verified</em> and <em>Closed</em>,
        or is <em>Cancelled</em>.
      </p>
      <p>
        A <em>restricted</em> incident (marked with a lock), for example one involving a minor
        or misconduct, is hidden from everyone without <em>View Restricted Incidents</em>.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Incident Categories</strong>: the kinds of incident, each with a
          default severity. Only active categories can be chosen.
        </li>
        <li>
          <strong>Setup › Security Areas</strong>: the areas an incident can be placed in. Only
          active areas can be chosen.
        </li>
        <li>
          <strong>Setup › Security Booths</strong> and{' '}
          <strong>Event Management › Events</strong>: optional, to say an incident happened at a
          booth or an event.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Report Incident</strong>: give the title, when it happened (not in the
          future), the category (which fills in its default severity), the severity, and what
          happened. Optionally the event, booth, area, exact location, what was done on the
          spot, and the risk on the Risk Register this is an occurrence of. You can name the
          people involved (victim, witness, suspect and so on), either picked from people on
          record or typed in. Reporting opens the new incident, which starts as{' '}
          <em>Reported</em>.
        </li>
        <li>
          The list shows incidents that are not closed or cancelled by default.{' '}
          <strong>Filter</strong> by number or title, status, category, severity, when it
          happened, event, booth or area, or show only incidents with overdue actions. Users who
          can see restricted incidents can also show only those.
        </li>
        <li>
          <strong>Overdue</strong> counts the actions past their due date and not done, on
          incidents not yet closed or cancelled.
        </li>
        <li>Click an incident&apos;s number to open it and work on it.</li>
        <li>
          <em>View Incidents</em> lets you see incidents. <em>Report Incidents</em> also lets you
          report them and add to their timeline and evidence. <em>Manage Incidents</em> is
          needed for everything else: editing, investigating, actions, closing and reopening.
          Only users with <em>View Restricted Incidents</em> see restricted incidents or can
          mark one restricted.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Incident Categories, Setup › Security Areas and Setup › Security Booths.</li>
        <li>Event Management › Events: the event an incident happened at.</li>
        <li>Incidents &amp; Quality › Risk Register: the risk an incident is an occurrence of.</li>
        <li>People on record (visitors, karkuns and employees): the people involved.</li>
        <li>
          Incidents &amp; Quality › Inspections and › Drills: an incident can also be raised from
          a failed inspection finding or from a drill. It gets the <em>Procedure breach</em>{' '}
          category and links back to where it came from.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong> and ›{' '}
          <strong>Event Incident Report</strong>: their figures are built from incidents.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Risk Register</strong>: a risk shows the incidents
          linked to it.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Ban / Watch List</strong>: an entry can be linked to
          the incidents behind it.
        </li>
        <li>
          A visitor&apos;s <strong>Incidents</strong> tab (Visitors › open a visitor): every
          incident that names them.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default IncidentsHelp;
