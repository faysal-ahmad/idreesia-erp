import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Training (employee training sessions). */
const TrainingSessionsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Training sessions for employees. Each session runs one training course for a set of
        current employees, on a date or a date range.
      </p>
      <p>
        When a session is completed, each attendee&apos;s attendance and result are recorded.
        Everyone who was present and passed automatically gets the course&apos;s competencies
        at the course&apos;s levels, dated the day the session ended. Expiry follows each
        competency&apos;s validity, and a renewal never lowers a current level.
      </p>
      <p>
        Some time after a session is completed, its effectiveness is checked: how well the
        training worked for each attendee who was present.
      </p>
      <p>This is kept separate from HR - Karkuns training.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills employees can hold, with how long
          each stays valid. The settings button there also sets how many days after a session
          its effectiveness check is due.
        </li>
        <li>
          <strong>Setup › Training Courses</strong>: each course and the competencies (and
          levels) passing it gives. Only active courses can be used for new sessions.
        </li>
        <li>
          <strong>Setup › Jobs → Requirements</strong>: which competencies each job needs.
          Training Needs is worked out from these.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New Session</strong>: pick the course, then give a title, the dates, the
          trainer (a karkun, or an external name typed in) and the venue. Saving opens the
          session.
        </li>
        <li>
          On the session: add attendees and attach files. While it is <em>Planned</em> you can
          edit it. When it is over, <strong>Complete</strong> it and enter each
          attendee&apos;s attendance, result and score, or <strong>Cancel</strong> it with a
          reason. After that, the session&apos;s details and attendees can no longer be changed.
          On a completed session, record each present attendee&apos;s effectiveness.
        </li>
        <li>
          <strong>Training Needs</strong>: current employees whose competences are missing,
          below the required level, expired or about to expire against their job&apos;s
          requirements, grouped by the course that would close the gap. Employees a reviewed
          appraisal recommended a course for are listed under it too, marked in purple, until
          they pass that course. Narrow it to one job if needed. <strong>Plan Session</strong>{' '}
          starts a new session already filled with that course and those employees.
        </li>
        <li>
          <strong>Filter</strong> the list by status, course or dates, or show only sessions
          due an effectiveness check. Click a session&apos;s name to open it.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed to create, change, complete or cancel sessions and to record effectiveness.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Competencies and Setup › Training Courses: what a session teaches.</li>
        <li>Setup › Jobs (requirements): who needs training.</li>
        <li>
          Quality › Appraisals: courses recommended in reviewed appraisals show in Training
          Needs.
        </li>
        <li>Employees: the attendees. A trainer can be a karkun.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          An employee&apos;s <strong>Quality</strong> tab (Employees › open an employee): the
          competence records completed sessions give, and their training history.
        </li>
        <li>
          Quality › <strong>Skills Matrix</strong> and Quality ›{' '}
          <strong>Expiring Competences</strong>: built from those competence records.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: sessions completed and people trained this
          year, and effectiveness checks due.
        </li>
        <li>
          <strong>Training Needs</strong>: an employee drops off once a session closes their
          gap or meets an appraisal&apos;s recommendation.
        </li>
        <li>The mobile app: employees see the sessions they are on, except cancelled ones.</li>
      </ul>
    </HelpSection>
  </>
);

export default TrainingSessionsHelp;
