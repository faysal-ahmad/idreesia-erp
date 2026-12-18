import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Skills Matrix. */
const SkillsMatrixHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        A grid of current employees against the competencies their jobs require. Each row is an
        employee; each column is a competency some job in view requires.
      </p>
      <p>
        Each cell shows the level the employee holds (L1, L2, …, or a dash when not held) and
        is coloured by its status: <em>Met</em>, <em>Expiring</em> (still met but expiring
        soon), <em>Below Level</em>, <em>Expired</em> or <em>Missing</em>. A cell their own job
        does not require only shows when they hold it. Only each employee&apos;s latest record
        of a competency counts. Hover a cell for the required level, whether it is mandatory,
        and the expiry date.
      </p>
      <p>This is kept separate from the HR - Karkuns skills matrix.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills employees can hold and how long
          each stays valid. Its <em>Quality Settings</em> button sets the expiry warning, how
          many days before expiry a competence shows as Expiring.
        </li>
        <li>
          <strong>Setup › Jobs → Requirements</strong>: which competencies each job needs, at
          what level, and whether each is mandatory. Only jobs with requirements appear here.
        </li>
        <li>Employees need a job to appear in the matrix.</li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Pick one or more jobs to narrow the matrix; leave it empty for every job with
          requirements.
        </li>
        <li>
          Click an employee&apos;s name to open their Quality tab, where competences are
          recorded, renewed and verified.
        </li>
        <li>
          <strong>Excel</strong> downloads the matrix for the jobs chosen. The reload button
          refreshes it.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Manage Quality Records</em> lets you see this
          page. It only reads; competences are changed on the employee&apos;s Quality tab.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Jobs (requirements) and Setup › Competencies.</li>
        <li>
          Employees and their jobs, and the competence records on each employee&apos;s Quality
          tab, including those given by completed Quality › Training sessions.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>
        Nothing reads this page itself. The same statuses drive the competence figures and
        alerts on Quality › <strong>Dashboard</strong>.
      </p>
    </HelpSection>
  </>
);

export default SkillsMatrixHelp;
