import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Expiring Competences. */
const ExpiringListHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The competences of current employees that have expired or will expire soon, soonest
        first, so they can be renewed in time.
      </p>
      <p>
        Only each employee&apos;s latest record of a competency is listed, and only records
        with an expiry date. Competences their job does not require are listed too. The status
        shows <em>Expired</em>, <em>Expiring</em> (within the expiry warning) or <em>Met</em>{' '}
        (in the chosen window but not yet within the warning).
      </p>
      <p>This is kept separate from HR - Karkuns expiring competences.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: how long each competency stays valid, which
          sets a record&apos;s expiry unless one is entered with the record. Its{' '}
          <em>Quality Settings</em> button sets the expiry warning, how many days before expiry
          a competence shows as Expiring.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Choose the window: expired only, or expired plus those expiring within 30, 60 or 90
          days or 6 months. It starts at 30 days.
        </li>
        <li>Pick a job to see only its employees.</li>
        <li>
          Click an employee&apos;s name to open their Quality tab. A competence is renewed by
          recording a newer one there, or by passing a Quality › Training session that gives
          it. The newer record then replaces the old one here.
        </li>
        <li>
          <em>View Quality Records</em> or <em>Manage Quality Records</em> lets you see this
          page. It only reads.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>The competence records on each employee&apos;s Quality tab, and their expiry dates.</li>
        <li>Employees and their jobs, and Setup › Competencies.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <p>
        Nothing reads this page itself. The expired and expiring alerts and tiles on Quality ›{' '}
        <strong>Dashboard</strong> point here.
      </p>
    </HelpSection>
  </>
);

export default ExpiringListHelp;
