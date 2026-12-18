import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for one NCR (Quality → Corrective Actions → an NCR). */
const NcrViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One nonconformity report: what happened, its root cause, the corrective actions taken,
        whether they worked, and any files. The steps at the top show where it stands.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ol>
        <li>
          <strong>Open</strong>: <strong>Start Investigation</strong> when work on it begins.
        </li>
        <li>
          <strong>Investigating</strong>: use <strong>Edit</strong> to record the root cause,
          and <strong>Add Action</strong> for each corrective action (what to do, an optional
          owner, a due date). <strong>Actions Planned</strong> needs the root cause and at
          least one action.
        </li>
        <li>
          <strong>Action planned</strong>: <strong>Mark done</strong> each action as it is
          finished, with the date and remarks. <strong>Implemented</strong> needs every action
          done.
        </li>
        <li>
          <strong>Implemented</strong>: <strong>Verify</strong> whether the actions worked.{' '}
          <em>Effective</em> moves it to Verified. <em>Not effective</em> needs a reason and
          sends it back to Action planned, to add or redo actions.
        </li>
        <li>
          <strong>Verified</strong>: <strong>Close</strong> it.
        </li>
      </ol>
      <ul>
        <li>
          Actions can be added, edited or removed until the NCR is implemented. A done action
          can no longer be changed or removed. Actions past their due date and not done are
          marked <em>Overdue</em>.
        </li>
        <li>
          Until it is closed or cancelled you can <strong>Edit</strong> its details and attach
          files, or <strong>Cancel NCR</strong> with an optional reason. After that it can no
          longer be changed.
        </li>
        <li>
          <strong>Raised From</strong> shows the audit or SOP rule it came from, if any.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed for every change. A restricted NCR is only visible with{' '}
          <em>View Restricted NCRs</em>.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Employees: who the NCR is about, and who owns each action.</li>
        <li>Setup › Jobs: the job the NCR is about.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>Dashboard</strong>: open NCRs, NCRs awaiting closure (verified)
          and overdue actions.
        </li>
        <li>
          The audit finding or SOP finding it was raised from shows this NCR.
        </li>
        <li>
          An employee&apos;s disciplinary records (Employees › open an employee ›{' '}
          <strong>Quality</strong>) can be linked to this NCR.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default NcrViewHelp;
