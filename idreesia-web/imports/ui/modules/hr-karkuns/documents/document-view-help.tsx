import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Documents → a karkun document. */
const KarkunDocumentViewHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        One controlled document for karkuns: its details, who it applies to, its revisions,
        and who has acknowledged its current revision.
      </p>
      <p>
        A revision goes <em>Draft</em> → <em>Submitted</em> → <em>Approved</em>. Approving one
        makes it the current revision and marks the previous one <em>Superseded</em>. A
        submitted revision can be returned to draft; a draft or submitted revision can be{' '}
        <em>Withdrawn</em>. Only one revision can be open (draft or submitted) at a time.
      </p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ul>
        <li>
          <strong>Setup › Duties &amp; Shifts</strong>, <strong>Setup › Teams</strong> and{' '}
          <strong>Karkuns</strong>: who the document can apply to.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>Document</strong> tab: the details, current revision (<strong>Read</strong>{' '}
          opens its text), review interval and next review. Under <em>Applies To</em>,{' '}
          <strong>Change</strong> sets the duties (the karkuns on their teams), teams (their
          members) and named karkuns it applies to.
        </li>
        <li>
          <strong>Revisions</strong> tab: click a revision to open its text.{' '}
          <strong>New Revision</strong> starts a draft from the current revision&apos;s text.
          On a draft, <strong>Submit for Approval</strong> asks what changed; after that its
          text can&apos;t change. <strong>Withdraw</strong> abandons an open revision.
          Approving or returning is done on the revision&apos;s page.
        </li>
        <li>
          <strong>Acknowledgements</strong> tab: karkuns the document applies to, with their
          duties, and when each acknowledged the current revision. Once a revision is approved,
          tick pending karkuns and use <strong>Record Acknowledgement</strong> with the date
          (not in the future, not before the revision took effect). A wrong one can be removed.
        </li>
        <li>
          <strong>Record Review</strong>: the current revision was checked and is still right.
          The next review is due one interval after that date.
        </li>
        <li>
          <strong>Mark Obsolete</strong> retires the document (withdraw any open revision
          first); <strong>Reactivate</strong> brings it back. An obsolete document can&apos;t
          be revised, reviewed or acknowledged. <strong>Edit</strong> changes the details;
          a new review interval moves the next review date.
        </li>
        <li>
          <strong>Compliance Rules</strong> (once a revision is approved) opens Quality › SOP
          Rules for this document.
        </li>
        <li>
          <em>Manage Quality Records</em> is needed for every change here.{' '}
          <em>Approve Documents</em> also allows Record Review.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Duties &amp; Shifts, Setup › Teams and Karkuns: who the document applies to.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          A karkun&apos;s <strong>Quality</strong> tab, Quality › <strong>Dashboard</strong>{' '}
          and Quality › <strong>Audits</strong>: who has acknowledged the current revision.
        </li>
        <li>
          Quality › <strong>SOP Rules</strong>: rules taken from the current revision.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunDocumentViewHelp;
