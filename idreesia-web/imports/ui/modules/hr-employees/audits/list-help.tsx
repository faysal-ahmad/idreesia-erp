import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Audits (internal HR audits). */
const HrAuditsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Internal HR audits. Each audit works through one audit checklist, for every job or
        only some jobs. When an audit is planned, the checklist&apos;s items are copied into it
        as its findings, so later changes to the checklist do not change existing audits.
      </p>
      <p>
        Each audit goes through: Planned → In progress → Completed. It can be cancelled while
        planned or in progress.
      </p>
      <p>This is kept separate from HR - Karkuns audits.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Audit Checklists</strong>: what to check. Each item can be one the
          ERP checks itself from the quality records (mandatory competences held, no expired
          competences, documents acknowledged, inductions finished within 30 days, probation
          appraisals done). Only active checklists can be used for new audits.
        </li>
        <li>
          <strong>Setup › Jobs</strong>: an audit can be limited to some jobs.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New Audit</strong>: pick the checklist, then give a title, the audit date,
          the auditor (optional) and the jobs (empty means every job). Saving opens the audit.
        </li>
        <li>
          On the audit: <strong>Start Audit</strong>, record a result for each finding, run the
          automatic checks, raise NCRs from nonconformities or observations, then{' '}
          <strong>Complete</strong> it.
        </li>
        <li>
          <strong>Filter</strong> by status (<em>Open</em> means planned or in progress) or by
          checklist. Click an audit&apos;s number to open it.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed to plan, change, run, complete or cancel audits.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Audit Checklists: what each audit checks.</li>
        <li>Setup › Jobs: which employees an audit covers.</li>
        <li>Employees: the auditor.</li>
        <li>
          The automatic checks read competence records, documents and acknowledgements,
          inductions and appraisals.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>Corrective Actions</strong>: NCRs raised from audit findings, with
          source <em>Internal audit</em>.
        </li>
        <li>
          Setup › Audit Checklists: a checklist used by an audit can not be removed, only made
          inactive.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default HrAuditsHelp;
