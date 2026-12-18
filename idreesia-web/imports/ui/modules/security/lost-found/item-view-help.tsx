import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Incidents & Quality → Lost & Found → one item. */
const LostFoundItemViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One lost report or found item: what it is, when and where, who lost or found it, where a
        found item is kept, its photos, and what became of it.
      </p>
      <p>
        It starts <em>Open</em>. It can be <em>Matched</em> with an entry of the other kind, and
        ends either <em>Returned</em> to its owner or <em>Disposed / closed</em>.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Edit</strong>: change the details while the entry is open or matched. Whether
          it was lost or found can not be changed.
        </li>
        <li>
          <strong>Match</strong> (open entries only): pick an open entry of the other kind, from
          the latest ones or by searching number, description or location. Both become matched
          and show each other. <strong>Undo Match</strong> makes both open again.
        </li>
        <li>
          <strong>Return to Owner</strong> (open or matched): enter who it was returned to, with
          their CNIC, phone, the time and a note. The name and phone are filled in from the lost
          report. A matched pair is returned together.
        </li>
        <li>
          <strong>Dispose Of</strong> (found item) or <strong>Close Report</strong> (lost
          report): only while open, with a note on what was done or why. Undo a match first.
        </li>
        <li>
          <strong>Photos</strong>: add or remove them until the entry is returned or disposed of.
        </li>
        <li>
          Once returned or disposed of, nothing on the entry can change.
        </li>
        <li>
          <em>Manage Lost &amp; Found</em> is needed to see this page and for every change on it.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Security Areas and Event Management › Events: where and when.</li>
        <li>The matched lost report or found item, when there is one.</li>
      </ul>
    </HelpSection>
  </>
);

export default LostFoundItemViewHelp;
