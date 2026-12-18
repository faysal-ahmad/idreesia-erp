import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Training → one training session. */
const TrainingSessionViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One employee training session: its course, dates, trainer, attendees and files. A
        session starts <em>Planned</em>, and ends either <em>Completed</em> (results recorded)
        or <em>Cancelled</em>.
      </p>
      <p>
        <strong>Passing Gives</strong> shows the competencies, and levels, that attendees who
        are present and pass will get.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Training Courses</strong>: the session&apos;s course and the
          competencies it gives.
        </li>
        <li>
          <strong>Setup › Competencies</strong>: how long each competency stays valid, and the
          number of days before the effectiveness check is due.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          While <em>Planned</em>: <strong>Add Attendees</strong> (current employees only),
          remove them, <strong>Edit</strong> the title, dates, trainer, venue or remarks (the
          course can not be changed), and attach files.
        </li>
        <li>
          <strong>Complete</strong>: once the session has started and has attendees, enter each
          attendee&apos;s attendance, result, score and remarks. Absent attendees are marked{' '}
          <em>Not assessed</em>. Everyone present who passed, and is still a current employee,
          gets the course&apos;s active competencies, dated the day the session ended (or
          today, if completed early). A renewal never lowers a current level.
        </li>
        <li>
          <strong>Cancel Session</strong>: stops a planned session, with an optional reason.
        </li>
        <li>
          Once completed or cancelled, the details and attendees can no longer be changed.
          Files can still be added.
        </li>
        <li>
          <strong>Effectiveness</strong> (completed sessions): for each attendee who was
          present, click <em>Record</em> to rate from 1 (No effect) to 5 (Very effective) how
          well the training worked, with the date it was checked and remarks. The{' '}
          <strong>Effectiveness Due</strong> date shows when the check falls due.
        </li>
        <li>
          Click an attendee&apos;s name to open their Quality tab.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed for every change on it.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Training Courses and Setup › Competencies: what the session gives.</li>
        <li>Employees: the attendees, and their jobs. A trainer can be a karkun.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Each attendee&apos;s <strong>Quality</strong> tab (Employees › open an employee): the
          competence records and training history a completed session gives.
        </li>
        <li>
          Quality › <strong>Skills Matrix</strong>, Quality ›{' '}
          <strong>Expiring Competences</strong> and Quality › Training ›{' '}
          <strong>Training Needs</strong>: updated from those records.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: sessions completed, people trained and
          effectiveness checks due.
        </li>
        <li>The mobile app: attendees see this session unless it is cancelled.</li>
      </ul>
    </HelpSection>
  </>
);

export default TrainingSessionViewHelp;
