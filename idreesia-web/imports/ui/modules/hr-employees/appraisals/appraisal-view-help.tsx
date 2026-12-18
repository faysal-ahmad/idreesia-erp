import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Appraisals → one appraisal. */
const AppraisalViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One employee appraisal: the ratings against each criterion of its template, strengths,
        what to improve, recommended training and files, and where it stands in its workflow:{' '}
        <em>Draft</em> → <em>Submitted</em> → <em>Reviewed</em> → <em>Acknowledged</em> →{' '}
        <em>Closed</em>, or <em>Cancelled</em>.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Appraisal Templates</strong>: the criteria, weights and rating
          labels. This appraisal kept its own copy when it was started.
        </li>
        <li>
          <strong>Setup › Training Courses</strong>: the active courses that can be
          recommended.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Draft</strong>: change the period and reviewer, rate each criterion from 1 to
          5 with comments, and fill in strengths, what to improve and recommended training.{' '}
          <strong>Save</strong> keeps the draft. <strong>Submit</strong> saves it and sends it
          for review; every criterion must be rated first, and the overall rating is then
          worked out as the weighted average.
        </li>
        <li>
          <strong>Submitted</strong>: <strong>Review</strong> it with optional reviewer
          comments, or <strong>Return to Draft</strong> saying what needs changing (shown at the
          top of the draft).
        </li>
        <li>
          <strong>Reviewed</strong>: <strong>Record Acknowledgement</strong> with the date the
          employee saw it and their comments. Employees can also acknowledge it themselves in
          the mobile app.
        </li>
        <li>
          <strong>Acknowledged</strong>: <strong>Close</strong> it.
        </li>
        <li>
          <strong>Cancel Appraisal</strong>: possible at any point before closed, with an
          optional reason.
        </li>
        <li>
          Files can be attached until the appraisal is closed or cancelled. Click the
          employee&apos;s name to open their Quality tab.
        </li>
        <li>
          <em>Manage Quality Records</em> is needed to edit, submit, record the acknowledgement,
          cancel and attach files. <em>Review Appraisals</em> is needed to review, return and
          close. <em>View Quality Records</em> lets you see it only.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Appraisal Templates: the criteria and rating labels.</li>
        <li>Employees: the employee, their job, and who they report to.</li>
        <li>Setup › Training Courses: the courses to recommend.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Quality › Training › <strong>Training Needs</strong>: once reviewed, the employee
          shows under each recommended course until they pass it.
        </li>
        <li>
          Confirming the employee after probation: a probation appraisal&apos;s status and
          overall rating are shown there.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: appraisal coverage and probations without an
          appraisal.
        </li>
        <li>The mobile app: the employee sees it once it is reviewed.</li>
      </ul>
    </HelpSection>
  </>
);

export default AppraisalViewHelp;
