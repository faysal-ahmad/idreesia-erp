import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → SOP Findings (karkun SOP findings). */
const KarkunSopFindingsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        What the approved karkun SOP rules found when they were last checked. Each finding is a
        karkun, an NCR, or a row from a data query, with details of what is wrong.
      </p>
      <p>
        Rules are checked every night with no AI involved, and whenever someone uses{' '}
        <strong>Check All Now</strong>. Each check adds new findings and removes ones that are no
        longer found; the rest keep their status and NCR. Changing, retiring or deleting a rule
        removes its findings.
      </p>
      <p>This is kept separate from HR - Employees SOP findings.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Quality › SOP Rules</strong>: approved rules. Draft and retired rules have no
          findings.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Filter</strong> by document and by status (<em>Open</em> by default, or{' '}
          <em>Dismissed</em>). Coming from a rule&apos;s Open Findings count shows only that
          rule&apos;s findings.
        </li>
        <li>
          Click a finding to open the karkun or NCR it is about. <strong>Found Since</strong> is
          when it was first found.
        </li>
        <li>
          <strong>Raise NCR</strong>: choose the severity and describe what happened. This creates
          an NCR in Quality › Corrective Actions, linked to the karkun when the finding is about
          one. Only for open findings, and only once per finding.
        </li>
        <li>
          <strong>Dismiss</strong> sets a finding aside (e.g. an agreed exception), with an
          optional reason. It stays dismissed for as long as the rule keeps finding it.{' '}
          <strong>Reopen</strong> makes it open again.
        </li>
        <li>
          <strong>Check All Now</strong> checks every approved rule now.
        </li>
        <li>
          <em>View Quality Records</em>, <em>Manage Quality Records</em> or{' '}
          <em>Approve Documents</em> lets you see this page. <em>Manage Quality Records</em> is
          needed to raise NCRs, dismiss, reopen and check.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Quality › SOP Rules: the approved rules and their SOPs.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>Corrective Actions</strong>: NCRs raised here.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: the count of open SOP findings (when not narrowed
          to one duty).
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunSopFindingsHelp;
