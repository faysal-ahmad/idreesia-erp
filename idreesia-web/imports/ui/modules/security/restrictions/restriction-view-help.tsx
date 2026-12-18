import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Ban / Watch List → one entry. */
const RestrictionViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One entry on the ban / watch list: who it is, whether they are <em>Banned</em> or on{' '}
        <em>Watch</em>, where it applies, why, and the dates it is in force. It also shows the
        incidents behind it, the cards issued to the person anyway, and photos and documents.
      </p>
      <p>
        Its <strong>State</strong> follows from its dates: <em>Upcoming</em> before the start
        date, <em>Active</em> while in force, <em>Expired</em> after the end date. An entry
        stays in force until its end date, or until it is <em>Lifted</em>.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Edit</strong>: change the person, type, where it applies, reason, dates or
          linked incidents. Incidents you can not see stay linked. An expired entry can be
          edited, for example to extend it.
        </li>
        <li>
          <strong>Lift</strong>: ends the entry early. A reason is required and is kept on the
          entry. A lifted entry can no longer be edited, lifted again, or have its files changed.
        </li>
        <li>
          <strong>Photos &amp; Documents</strong>: add or remove files while the entry is not
          lifted.
        </li>
        <li>
          <strong>Incidents</strong>: the linked incidents you are allowed to see. Restricted
          incidents you can not see are counted but not listed. This section only shows if you
          can view incidents.
        </li>
        <li>
          <strong>Cards Issued Anyway</strong>: each night stay, baggage or parking card issued
          to this person while the entry was active, with the booth and who issued it.
        </li>
        <li>
          <em>View Ban / Watch List</em> lets you see this page. <em>Manage Ban / Watch List</em>{' '}
          is needed to edit, lift or change files.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>The person&apos;s visitor, karkun or employee record, for their name, CNIC and phone.</li>
        <li>Incidents &amp; Quality › Incidents: the incidents linked to the entry.</li>
        <li>Security Booths: the cards issued at booths, shown under Cards Issued Anyway.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          <strong>Visitors</strong> (open a visitor) and the night stay, baggage and parking
          card screens at <strong>Security Booths</strong>: warn about the person, with this
          entry&apos;s reason, while it is active. Lifting it or letting it expire stops the
          warning.
        </li>
        <li>
          Incidents &amp; Quality › <strong>Dashboard</strong>: counts this entry if it is active
          and ends soon.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default RestrictionViewHelp;
