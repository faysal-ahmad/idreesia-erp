import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Event Incident Report. */
const EventIncidentReportHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One event&apos;s incidents in figures: how many there were and of what kind, where and
        at what hour they happened, how quickly they were closed, and the lessons learned from
        the event.
      </p>
      <p>
        Restricted incidents are counted only for users with{' '}
        <em>View Restricted Incidents</em>.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Event Management › Events</strong>: the event to report on.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Incidents</strong>: incidents are counted for an
          event when the event is chosen on them.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Choose the event</strong>. <strong>Excel</strong> downloads its report.
        </li>
        <li>
          The tiles show the incidents, how many are still open, closed or cancelled, and the
          average hours from reported to closed for the closed ones. Click{' '}
          <strong>Incidents</strong> to see them in the incident list.
        </li>
        <li>
          The counts by category, severity, area, booth and hour of the day, and the list of
          the event&apos;s incidents. Click an incident&apos;s number to open it.
        </li>
        <li>
          <strong>Lessons learned</strong>: what went well, what didn&apos;t, and what to do
          differently next time. Type it and <strong>Save</strong>; saving it empty clears it.
        </li>
        <li>
          <em>Report</em>, <em>View</em> or <em>Manage Incidents</em> lets you see this page.{' '}
          <em>Manage Incidents</em> is needed to change the lessons learned; others only read
          them.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Event Management › Events.</li>
        <li>
          Incidents &amp; Quality › Incidents, with their categories (Setup › Incident
          Categories), areas (Setup › Security Areas) and booths (Setup › Security Booths).
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>Nothing. The lessons learned are kept with the event and shown only here.</p>
    </HelpSection>
  </>
);

export default EventIncidentReportHelp;
