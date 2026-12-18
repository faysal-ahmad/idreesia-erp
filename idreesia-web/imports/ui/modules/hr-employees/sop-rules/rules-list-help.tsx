import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → SOP Rules. */
const SopRulesHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        SOP rules turn an SOP (a document in Quality › Documents) into checks the ERP runs on its
        own data. Each rule belongs to one document and is either a <em>standard check</em> from a
        fixed list, or a <em>data query</em> whose result rows are the findings.
      </p>
      <p>
        A rule starts as a <em>Draft</em>. Once someone approves it, it is checked every night
        with no AI involved, and the results appear on Quality › SOP Findings. Each check brings
        the rule&apos;s findings up to date: new ones are added, ones no longer found are removed,
        and the rest keep their status and NCR.
      </p>
      <p>The standard checks are:</p>
      <ul>
        <li>
          <strong>Mandatory competence missing</strong>: employees missing a mandatory competence
          their job requires, or holding it below the required level.
        </li>
        <li>
          <strong>Required competence expired</strong>: employees whose required competence has
          expired.
        </li>
        <li>
          <strong>Document not acknowledged</strong>: people the document (this SOP, or another
          one) applies to who haven&apos;t acknowledged its current revision.
        </li>
        <li>
          <strong>Induction overdue</strong>: inductions still open after 30 days.
        </li>
        <li>
          <strong>Probation without appraisal</strong>: probation ending within the given days (0
          once it has ended) with no probation appraisal.
        </li>
        <li>
          <strong>Training refresher overdue</strong>: employees with no completed session of a
          course (present and not failed) in the given months.
        </li>
        <li>
          <strong>NCR open too long</strong>: NCRs still open more than the given days after they
          were raised, of one severity or any. Restricted NCRs are left out.
        </li>
      </ul>
      <p>
        Checks about people can be limited to some jobs; otherwise they cover all current
        employees. Data queries only see what any quality user may see: no pay, restricted NCRs
        or disciplinary records.
      </p>
      <p>This is kept separate from HR - Karkuns SOP rules.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Quality › Documents</strong>: the SOP, active and with an approved revision.
          Proposing rules with AI also needs English text in that revision.
        </li>
        <li>
          <strong>Setup › Competencies</strong> and <strong>Setup › Jobs → Requirements</strong>:
          what each job requires, for the competence checks.
        </li>
        <li>
          <strong>Setup › Training Courses</strong>: the course a refresher check looks for.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Filter</strong> by document and status. A document must be chosen before you
          can propose or add rules. Retired rules only show when you filter for them.
        </li>
        <li>
          <strong>Propose Rules with AI</strong>: the AI reads the SOP&apos;s approved English
          text and proposes up to 10 rules, each with how many it finds today or why it
          can&apos;t be added. Tick the ones you want and <strong>Add as Drafts</strong>. Rules
          proposed this way carry an <em>AI</em> tag. Needs AI to be configured on the server.
        </li>
        <li>
          <strong>New Rule</strong> / <strong>Edit</strong>: a title, the SOP text it comes from,
          what it checks, and how it is checked (a standard check and its settings, or a data
          query). <strong>Test</strong> shows how many it finds today, without saving. Saving a
          change to an approved rule sends it back to draft and removes its findings.
        </li>
        <li>
          <strong>Approve</strong> a draft to start checking it. <strong>Check</strong> checks
          one approved rule now; <strong>Check All Now</strong> checks every approved rule, as
          the nightly run does.
        </li>
        <li>
          <strong>Retire</strong> stops checking a rule and removes its findings.{' '}
          <strong>Restore</strong> brings it back as a draft. <strong>Delete</strong> is only for
          draft or retired rules.
        </li>
        <li>
          <em>Needs Review</em>: the SOP has a newer approved revision. The rule keeps being
          checked; click <strong>Reviewed</strong> once you have confirmed it still holds.
        </li>
        <li>
          <strong>Last Checked</strong> shows a warning icon when the last check failed (hover
          for the reason). Click an <strong>Open Findings</strong> count to see that rule&apos;s
          findings.
        </li>
        <li>
          <em>View Quality Records</em>, <em>Manage Quality Records</em> or{' '}
          <em>Approve Documents</em> lets you see this page. <em>Manage Quality Records</em> is
          needed to propose, add, change, test, check, retire, restore, delete or review rules.{' '}
          <em>Approve Documents</em> is needed to approve them.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Quality › Documents: the SOPs and their approved revisions.</li>
        <li>
          For the checks: competence records and job requirements, document acknowledgements,
          inductions, probation and appraisals, training sessions, and corrective actions (NCRs).
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › <strong>SOP Findings</strong>: what the approved rules found.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: the count of open SOP findings.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default SopRulesHelp;
