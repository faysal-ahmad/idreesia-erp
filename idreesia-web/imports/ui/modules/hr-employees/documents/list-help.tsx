import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Documents (controlled documents). */
const HrDocumentsHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        HR&apos;s controlled documents: policies, SOPs, codes of conduct, job descriptions,
        forms and others. Each document has a unique number, an optional owner and a review
        interval.
      </p>
      <p>
        A document&apos;s text lives in its revisions. A revision is drafted, submitted, then
        approved; the approved one becomes the <em>current revision</em> and replaces the one
        before it. Each document is assigned to jobs and named employees, and HR records when
        each of them has acknowledged the current revision. A new revision has to be
        acknowledged again.
      </p>
      <p>This is kept separate from HR - Karkuns documents.</p>
    </HelpSection>

    <HelpSection title="Set up first">
      <ol>
        <li>
          <strong>Setup › Jobs</strong>: a document can apply to everyone in a job.
        </li>
        <li>
          <strong>Employees</strong>: the employees a document applies to, by job or by name.
        </li>
      </ol>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          <strong>New Document</strong>: give the document number, title, category, owner
          (optional), how often it must be reviewed (in months) and a description. Saving opens
          the document with an empty first revision, ready for its text.
        </li>
        <li>
          <strong>Filter</strong> by number or title, category, status (Active is shown by
          default; obsolete documents are hidden) or only documents due for review. Click a
          document&apos;s number to open it.
        </li>
        <li>
          The list shows the current revision, when it took effect, when the next review is due
          (a warning icon when it is due), and how many of the people it applies to have
          acknowledged the current revision.
        </li>
        <li>
          <em>View Quality Records</em> lets you see this page. <em>Manage Quality Records</em>{' '}
          is needed to create and change documents, revisions and acknowledgements.{' '}
          <em>Approve Documents</em> lets you see documents and approve or return submitted
          revisions.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="This page uses">
      <ul>
        <li>Setup › Jobs and Employees: who each document applies to.</li>
        <li>Karkuns: a document&apos;s owner is picked from the karkuns.</li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          An employee&apos;s <strong>Quality</strong> tab (Employees › open an employee), under
          Documents: the documents that apply to them and whether they acknowledged each.
        </li>
        <li>
          The mobile app: employees read the documents that apply to them and acknowledge them
          themselves.
        </li>
        <li>
          Quality › <strong>Dashboard</strong>: documents acknowledged and documents due for
          review.
        </li>
        <li>
          Setup › <strong>Induction Templates</strong>: an induction item can name a document to
          acknowledge.
        </li>
        <li>
          Quality › <strong>Audits</strong>: the &quot;Documents acknowledged&quot; check on an
          audit checklist.
        </li>
        <li>
          Quality › <strong>SOP Rules</strong>: rules are taken from a document&apos;s current
          revision.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default HrDocumentsHelp;
