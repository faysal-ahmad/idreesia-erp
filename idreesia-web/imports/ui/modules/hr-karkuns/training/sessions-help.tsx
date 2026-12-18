import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Training (training sessions). */
const KarkunTrainingSessionsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        Training sessions for karkuns. Each session runs one training course for a set of
        karkuns, on a date or a date range.
      </p>
      <p>
        When a session is completed, each attendee&apos;s attendance and result are recorded.
        Everyone who was present and passed automatically gets the course&apos;s competencies
        at the course&apos;s levels, dated the day the session ended. Expiry follows each
        competency&apos;s validity, and a renewal never lowers a current level.
      </p>
      <p>This is kept separate from HR - Employees training.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: the skills karkuns can hold, with how long
          each stays valid.
        </li>
        <li>
          <strong>Setup › Training Courses</strong>: each course and the competencies (and
          levels) passing it gives. Only active courses can be used for new sessions.
        </li>
        <li>
          <strong>Setup › Duties &amp; Shifts → Requirements</strong>: which competencies each
          duty needs. Training Needs is worked out from these.
        </li>
        <li>
          <strong>Setup › Teams</strong>: karkuns are placed on teams for duties. Training
          Needs only looks at karkuns on those teams.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New Session</strong>: pick the course, then give a title, the dates, the
          trainer (a karkun, or a name typed in) and the venue. Saving opens the session.
        </li>
        <li>
          On the session: add attendees and attach files. While it is <em>Planned</em> you can
          edit it. When it is over, <strong>Complete</strong> it and enter each
          attendee&apos;s attendance, result and score, or <strong>Cancel</strong> it with a
          reason. After that, the session&apos;s details and attendees can no longer be changed.
        </li>
        <li>
          <strong>Training Needs</strong>: karkuns whose competences are missing, below the
          required level, expired or about to expire against their duties&apos; requirements,
          grouped by the course that would close the gap. Narrow it to one duty if needed.{' '}
          <strong>Plan Session</strong> starts a new session already filled with that course
          and those karkuns.
        </li>
        <li>
          <strong>Filter</strong> the list by status, course or dates. Click a session&apos;s
          name to open it.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed to create, change, complete or cancel sessions.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Competencies and Setup › Training Courses: what a session teaches.</li>
        <li>Setup › Duties &amp; Shifts (requirements) and Setup › Teams: who needs training.</li>
        <li>Karkuns: the attendees, and a trainer who is a karkun.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          A karkun&apos;s <strong>Quality</strong> tab (Karkuns › open a karkun): the competence
          records completed sessions give, and their training history.
        </li>
        <li>
          Quality › <strong>Skills Matrix</strong> and Quality ›{' '}
          <strong>Expiring Competences</strong>: built from those competence records.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: sessions completed and karkuns trained this
          year.
        </li>
        <li>
          <strong>Training Needs</strong>: a karkun drops off once a session closes their gap.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunTrainingSessionsHelp;
