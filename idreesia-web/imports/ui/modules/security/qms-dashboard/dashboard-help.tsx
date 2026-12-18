import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Dashboard. */
const SecurityQmsDashboardHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        An overview of Incidents &amp; Quality: incident figures for a period, and what needs
        attention now. It only reads; nothing is changed here.
      </p>
      <p>
        You only see the parts your permissions allow: incident figures with an incident
        permission (restricted incidents only with <em>View Restricted Incidents</em>), and the
        ban / watch list, risk, inspection and drill parts with their own permissions.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <p>
        Nothing to set up for the page itself. Its figures come from incidents, the ban / watch
        list, the risk register, inspections and drills. The <strong>Settings</strong> button
        (the gear) sets when a ban / watch list entry ending soon, or a long gap since the last
        drill, needs attention.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Pick the <strong>dates</strong> (the last 12 months, this month included, if left
          empty) and optionally one <strong>event</strong>. <strong>Excel</strong> downloads the
          dashboard.
        </li>
        <li>
          <strong>Needs attention</strong> covers everything, whatever the dates or event:
          corrective actions past their due date, ban / watch list entries ending soon, risks
          overdue for review, inspections with a failed finding and no incident raised, and
          drills overdue.
        </li>
        <li>
          <strong>Incidents</strong>: incidents that happened in the period, how many are still
          open, closed or cancelled, the mean time from reported to investigation (or actions
          planned) and to closed, by month, by day of the week and hour, and by category,
          severity, area and booth.
        </li>
        <li>
          <strong>Corrective actions by owner</strong>: actions not yet done on incidents not
          closed or cancelled, as they stand today (for the event, if one is picked).{' '}
          <strong>People in more than one incident</strong>: people on record named in two or
          more of the period&apos;s incidents.
        </li>
        <li>
          <strong>Risks, inspections and drills</strong>: active and overdue-for-review risks,
          high and critical risks, and inspections completed, those with failed findings, and
          drills held in the period.
        </li>
        <li>
          Most tiles, each <strong>View</strong> under Needs attention, and each person&apos;s
          name open the matching list.
        </li>
        <li>
          Any of <em>Report</em>, <em>View</em> or <em>Manage Incidents</em>,{' '}
          <em>View</em> or <em>Manage Ban / Watch List</em>,{' '}
          <em>View Risks, Inspections &amp; Drills</em>, <em>Manage Risks</em> or{' '}
          <em>Manage Inspections &amp; Drills</em> lets you see this page.{' '}
          <em>Manage Setup Data</em> is needed to change the settings.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Incidents &amp; Quality › Incidents: incidents and their corrective actions.</li>
        <li>Incidents &amp; Quality › Ban / Watch List: entries ending soon.</li>
        <li>Incidents &amp; Quality › Risk Register: active risks and their review dates.</li>
        <li>Incidents &amp; Quality › Inspections and › Drills.</li>
        <li>Event Management › Events: to narrow it to one event.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>Nothing. It only shows figures from the other pages.</p>
    </HelpSection>
  </>
);

export default SecurityQmsDashboardHelp;
