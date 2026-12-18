import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Expiring Competences. */
const KarkunExpiringListHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The competences of karkuns that have expired or will expire soon, soonest first, so
        they can be renewed in time.
      </p>
      <p>
        Only each karkun&apos;s latest record of a competency is listed, and only records with
        an expiry date. Competences their duties do not require are listed too. The status
        shows <em>Expired</em>, <em>Expiring</em> (within the expiry warning) or <em>Met</em>{' '}
        (in the chosen window but not yet within the warning).
      </p>
      <p>This is kept separate from HR - Employees expiring competences.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Competencies</strong>: how long each competency stays valid, which
          sets a record&apos;s expiry unless one is entered with the record. Its{' '}
          <em>Quality Settings</em> button sets the expiry warning, how many days before expiry
          a competence shows as Expiring.
        </li>
        <li>
          <strong>Setup › Teams</strong>: the duty filter finds a duty&apos;s karkuns through
          its teams.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Choose the window: expired only, or expired plus those expiring within 30, 60 or 90
          days, 6 months, or the expiry warning from Quality Settings, which it starts at.
        </li>
        <li>Pick a duty to see only the karkuns on its teams.</li>
        <li>
          Click a karkun&apos;s name to open their Quality tab. A competence is renewed by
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
        <li>The competence records on each karkun&apos;s Quality tab, and their expiry dates.</li>
        <li>Setup › Competencies, and Setup › Teams for the duty filter.</li>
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

export default KarkunExpiringListHelp;
