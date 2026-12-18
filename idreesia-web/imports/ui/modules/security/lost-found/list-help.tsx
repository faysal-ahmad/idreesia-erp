import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Lost & Found. */
const LostFoundHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The lost &amp; found register. Each entry is either a <em>Lost</em> report (someone lost
        something) or a <em>Found</em> item (something was handed in). Entries are numbered
        SEC-LF-year-number.
      </p>
      <p>
        A lost report can be matched with a found item, and the item is then returned to its
        owner. A found item nobody claims is disposed of, and a lost report no longer pursued is
        closed. A lost child is recorded as an incident, not here.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Security Areas</strong> (optional): the area an item was lost or found
          in. Only active areas can be chosen.
        </li>
        <li>
          <strong>Event Management › Events</strong> (optional): the event it happened during.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Record Item</strong>: choose Lost or Found, describe the item, and give when
          it happened (not in the future), the event, area and exact location, and who lost or
          found it with their phone and CNIC. For a found item, also where it is kept. Saving
          opens the entry.
        </li>
        <li>
          Statuses: <em>Open</em> → <em>Matched</em> (paired with an entry of the other kind) →{' '}
          <em>Returned</em>. An open entry can also be returned directly, or{' '}
          <em>Disposed / closed</em>. Returned and disposed entries can no longer change.
        </li>
        <li>
          <strong>Filter</strong> by text (number, description, contact or location), status,
          lost or found, dates, event or area. The list shows entries not yet returned (open or
          matched) unless you change the status. Click an entry&apos;s number to open it.
        </li>
        <li>
          <em>Manage Lost &amp; Found</em> is needed both to see this page and to record or
          change entries.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Security Areas and Event Management › Events: where and when.</li>
      </ul>
    </HelpSection>
  </>
);

export default LostFoundHelp;
