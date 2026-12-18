import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Corrective Actions (the karkun NCR list). */
const KarkunNcrsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Nonconformity reports (NCRs) for karkuns and duties. An NCR records something that
        went wrong (from a duty readiness audit, an incident, a complaint, a grievance, an SOP
        compliance check or anything else), why it happened, the corrective actions taken, and
        whether they worked. It can name the duty, one of the duty&apos;s locations, and the
        karkun it is about.
      </p>
      <p>
        Each NCR goes through: Open → Investigating → Action planned → Implemented → Verified
        → Closed. It can be cancelled at any point before it is closed.
      </p>
      <p>This is kept separate from HR - Employees corrective actions.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          Nothing is required. <strong>Setup › Duties &amp; Shifts</strong> is used if an NCR
          is about a duty or one of its locations.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New NCR</strong>: give a title, the date raised (not in the future), the
          source, the severity (minor, major or critical) and what happened. Optionally pick
          the duty, a location of that duty, and the karkun it is about. Saving opens the NCR.
        </li>
        <li>
          <strong>Restricted</strong> (only shown to users with <em>View Restricted NCRs</em>):
          hides the NCR from everyone without that permission, for example for conduct concerns
          and grievances. Restricted NCRs show a lock next to their number.
        </li>
        <li>
          <strong>Filter</strong> by status, severity, source or duty, or tick{' '}
          <em>Only with overdue actions</em>. The list starts with <em>Not closed</em> NCRs
          (everything except closed and cancelled). The <em>Overdue</em> column counts actions
          past their due date and not done.
        </li>
        <li>Click an NCR&apos;s number to open it and work through its steps.</li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed to raise, change or move NCRs along.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Karkuns: who an NCR is about, and who owns each action.</li>
        <li>Setup › Duties &amp; Shifts: the duty and location an NCR is about.</li>
        <li>
          Quality › Audits and Quality › SOP Findings: <strong>Raise NCR</strong> there creates
          an NCR here, with source <em>Duty readiness audit</em> or{' '}
          <em>SOP compliance check</em>.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>Dashboard</strong>: open NCRs, NCRs awaiting closure and overdue
          corrective actions (restricted NCRs only count for users who can see them).
        </li>
        <li>
          Quality › <strong>Audits</strong> and Quality › <strong>SOP Findings</strong>: each
          finding shows the NCR raised from it.
        </li>
        <li>
          Setup › Duties &amp; Shifts: a duty or location that an NCR names can not be deleted.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunNcrsHelp;
