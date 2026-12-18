import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Dashboard. */
const QmsDashboardHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One view of how the employee quality records stand today: competence against job
        requirements, training, appraisals, documents, corrective actions and staff movement.
        Every figure is worked out when the page opens; nothing is entered here.
      </p>
      <p>This is kept separate from the HR - Karkuns quality dashboard.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills employees can hold and how long
          each stays valid. Its <em>Quality Settings</em> button sets the expiry warning (how
          soon a competence counts as expiring) and when a training effectiveness check falls
          due.
        </li>
        <li>
          <strong>Setup › Jobs → Requirements</strong>: which competencies each job needs, at
          what level. The competence figures only cover jobs with requirements.
        </li>
        <li>
          Employees with a job. Without one they are counted as employees but have no
          requirements to meet.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Needs attention</strong>: what to follow up now, such as expired or expiring
          required competences, documents due for review, overdue corrective actions,
          effectiveness checks due, inductions open over 30 days, probation ending within 30
          days with no appraisal, and open SOP findings. Most have a <em>View</em> link to the
          page where it is handled.
        </li>
        <li>
          The figure tiles: click a tile to open the page behind it. <em>Requirements met</em>{' '}
          counts met and expiring requirements; <em>Requirements missing</em> includes those
          held below the required level.
        </li>
        <li>
          <strong>Competence by job</strong>: the same competence figures for each job.
        </li>
        <li>
          The job box narrows the employee count, competence, appraisal and exit figures to one
          job. Training, documents, corrective actions, the probation pass rate and the alerts
          always cover every job.
        </li>
        <li>
          <strong>Excel</strong> downloads the figures shown. The reload button refreshes them.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Manage Quality Records</em> lets you see this
          page. It only reads; nothing can be changed here.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Employees, and their jobs, employment status and joining, confirmation and exit history.</li>
        <li>
          Setup › Jobs (requirements), and the competence records and inductions on each
          employee&apos;s Quality tab.
        </li>
        <li>Quality › Training: completed sessions and effectiveness checks.</li>
        <li>Quality › Appraisals, Quality › Documents and Quality › Corrective Actions.</li>
        <li>Quality › SOP Findings.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>Nothing. It is a summary; the records it counts are kept on the pages above.</p>
    </HelpSection>
  </>
);

export default QmsDashboardHelp;
