import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for one duty readiness audit (Quality → Audits → an audit). */
const KarkunAuditViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One duty readiness audit: its details, a finding for each checklist item, the NCRs
        raised from them, and any files.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ol>
        <li>
          <strong>Planned</strong>: <strong>Start Audit</strong> when the audit begins.
          Findings can only be recorded while it is in progress.
        </li>
        <li>
          <strong>In progress</strong>: <strong>Record</strong> each finding&apos;s result
          (conforms, nonconformity, observation or not applicable) and notes.
        </li>
        <li>
          Items marked with the robot icon are checked by the ERP.{' '}
          <strong>Run Automatic Checks</strong> sets each to <em>Conforms</em> if nothing is
          found, or <em>Nonconformity</em> otherwise. Checks about karkuns list the karkuns
          found (on the teams of the audit&apos;s duties); shift checks name the shifts in the
          notes. It can be run again: results it set itself are refreshed, a result or notes
          you recorded yourself are kept, and findings that already have an NCR are left as
          they are.
        </li>
        <li>
          <strong>Raise NCR</strong> on a nonconformity or observation: choose the severity and
          describe what was found (empty uses the finding&apos;s notes). One NCR per finding.
          If the audit covers exactly one duty, the NCR is about that duty.
        </li>
        <li>
          <strong>Complete</strong> once every finding has a result. The findings can not be
          changed afterwards.
        </li>
      </ol>
      <ul>
        <li>
          While planned or in progress you can <strong>Edit</strong> the title, date, auditor
          and duties, attach files, or <strong>Cancel Audit</strong> with an optional reason.
        </li>
        <li>
          An NCR you can not see (restricted) shows as <em>Raised</em> without its number.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed for every change.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Audit Checklists: the items, copied in when the audit was planned.</li>
        <li>
          Setup › Duties &amp; Shifts and Setup › Teams: which duties, shifts and karkuns the
          automatic checks look at.
        </li>
        <li>
          Competence records, documents and acknowledgements, and inductions: what the
          automatic checks about karkuns read.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>Corrective Actions</strong>: NCRs raised here, with source{' '}
          <em>Duty readiness audit</em>, showing this audit as where they were raised from.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunAuditViewHelp;
