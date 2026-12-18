import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Appraisals. */
const AppraisalsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Employee appraisals. Each appraisal rates one current employee against the criteria of
        an appraisal template, for a period, and is of type Probation, Annual or Other.
      </p>
      <p>
        An appraisal moves through <em>Draft</em> → <em>Submitted</em> → <em>Reviewed</em> →{' '}
        <em>Acknowledged</em> → <em>Closed</em>. A reviewer can return a submitted one to
        draft, and anything before closed can be cancelled. The overall rating is the weighted
        average of the criteria ratings, worked out when it is submitted.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Appraisal Templates</strong>: the type, the criteria (with optional
          weights) and the label for each rating from 1 to 5. Only active templates can be
          used for new appraisals. An appraisal keeps its own copy, so later template changes
          do not affect it.
        </li>
        <li>
          <strong>Setup › Training Courses</strong>: needed only to recommend training in an
          appraisal.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New Appraisal</strong>: pick the employee, the template, the period and,
          optionally, the reviewer (left empty, it is the employee&apos;s manager). Starting it
          opens the draft.
        </li>
        <li>
          <strong>Filter</strong> by status, type or job. The list shows open appraisals (any
          status before closed, other than cancelled) at first. Click the employee or the
          appraisal to open it.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Review Appraisals</em> lets you see this page.{' '}
          <em>Manage Quality Records</em> is needed to start, fill in, submit, record the
          acknowledgement of, or cancel an appraisal. <em>Review Appraisals</em> is needed to
          review, return or close one.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Appraisal Templates: the criteria and rating labels.</li>
        <li>Employees: current employees, their jobs and who they report to.</li>
        <li>Setup › Training Courses: the training an appraisal can recommend.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › Training › <strong>Training Needs</strong>: once an appraisal is reviewed,
          the employee shows under each course it recommends, until they pass that course.
        </li>
        <li>
          An employee&apos;s <strong>Quality</strong> tab (Employees › open an employee): their
          appraisals.
        </li>
        <li>
          Confirming an employee after probation shows where their probation appraisal stands.
          It informs the decision but never blocks it. The Employees list can show those whose
          probation is ending without an appraisal.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: employees appraised in the last 12 months, and
          probations ending without an appraisal.
        </li>
        <li>
          The mobile app: employees see their appraisals once reviewed, and can acknowledge
          them there.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default AppraisalsHelp;
