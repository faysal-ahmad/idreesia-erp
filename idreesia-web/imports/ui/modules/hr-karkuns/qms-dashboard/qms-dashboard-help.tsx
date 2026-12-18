import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Dashboard. */
const KarkunQmsDashboardHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One view of how the karkun quality and duty records stand today: competence against
        duty requirements, attendance, training, inductions, documents and corrective actions.
        Every figure is worked out when the page opens; nothing is entered here.
      </p>
      <p>
        It covers the karkuns on the teams of the duties (mehfil duties are not included).
        This is kept separate from the HR - Employees quality dashboard.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills karkuns can hold and how long each
          stays valid. Its <em>Quality Settings</em> button sets the expiry warning, how soon a
          competence counts as expiring.
        </li>
        <li>
          <strong>Setup › Duties &amp; Shifts</strong>: the duties, their locations and shifts,
          and under <em>Requirements</em> which competencies each duty needs.
        </li>
        <li>
          <strong>Setup › Teams</strong>: each team&apos;s duty, location and shift, its
          karkuns and its coordinator. Only karkuns on teams are counted.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Needs attention</strong>: what to follow up now, such as expired or expiring
          required competences, documents due for review, overdue corrective actions,
          inductions open over 30 days, shifts with no team, shifts whose team has no
          coordinator, and open SOP findings. Most have a <em>View</em> link to the page where
          it is handled; overdue inductions are on each karkun&apos;s Quality tab.
        </li>
        <li>
          The figure tiles: click a tile to open the page behind it. <em>Requirements met</em>{' '}
          counts met and expiring requirements; <em>Requirements missing</em> includes those
          held below the required level.
        </li>
        <li>
          Attendance covers the last 90 days and counts only marked attendance.{' '}
          <em>Karkuns with no duty</em> are karkuns on the teams who were not present or late
          on any day in that time.
        </li>
        <li>
          <strong>By duty</strong>: competence and attendance figures for each duty.
        </li>
        <li>
          The duty box narrows the whole page to one duty: its karkuns, shifts, corrective
          actions, the training sessions its karkuns attended, and the documents that concern
          it. SOP findings are only counted across every duty.
        </li>
        <li>
          <strong>Excel</strong> downloads the figures shown. The reload button refreshes them.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Manage Quality Records</em> lets you see this
          page. It only reads. Restricted NCRs are only counted for users who also have{' '}
          <em>View Restricted NCRs</em>.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Duties &amp; Shifts (requirements, locations, shifts) and Setup › Teams.</li>
        <li>
          The competence records and inductions on each karkun&apos;s Quality tab (Karkuns ›
          open a karkun).
        </li>
        <li>Duty attendance from karkuns&apos; check-ins, as shown on the Duty Roster.</li>
        <li>Quality › Training, Quality › Documents and Quality › Corrective Actions.</li>
        <li>Quality › SOP Findings.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>Nothing. It is a summary; the records it counts are kept on the pages above.</p>
    </HelpSection>
  </>
);

export default KarkunQmsDashboardHelp;
