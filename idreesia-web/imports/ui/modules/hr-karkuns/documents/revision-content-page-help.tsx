import React from 'react';

import { HelpSection } from '/imports/ui/modules/common/page-help';

/** Help for Quality → Documents → a karkun document → a revision. */
const KarkunDocumentRevisionHelp = () => (
  <>
    <HelpSection title="What this page is">
      <p>
        The text of one revision of a karkun document, in English (required) and Urdu
        (optional), written in Markdown. Only a <em>Draft</em> revision of an active document
        can be edited; every other revision is read-only.
      </p>
    </HelpSection>

    <HelpSection title="How to use it">
      <ul>
        <li>
          Switch between <strong>English</strong> and <strong>Urdu</strong> at the top. A dot
          after a language means unsaved changes; <strong>Save</strong> keeps both. You are
          warned before leaving with unsaved changes, and when the English text changed after
          the Urdu text.
        </li>
        <li>
          When AI is set up, the sidebar offers <strong>Draft with AI</strong> (on a draft you
          can edit) and <strong>Review with AI</strong> (suggestions only; it changes nothing).{' '}
          <strong>Update Urdu from English</strong> (or the other way) has the AI bring the
          other language in line. AI changes can be undone until you save.
        </li>
        <li>
          Submit the draft for approval from the document&apos;s <strong>Revisions</strong>{' '}
          tab. It needs the English text.
        </li>
        <li>
          On a submitted revision, <strong>Approve</strong> with the date it takes effect: it
          becomes the current revision, the previous one is superseded, the next review is due
          one interval later, and every karkun it applies to must acknowledge it again.{' '}
          <strong>Return</strong> sends it back to draft with what needs changing, shown at the
          top of the draft.
        </li>
        <li>
          <em>Manage Quality Records</em> is needed to edit a draft.{' '}
          <em>Approve Documents</em> is needed to approve or return.
        </li>
      </ul>
    </HelpSection>

    <HelpSection title="What depends on this page">
      <ul>
        <li>
          Once approved, this text is what karkuns acknowledge, and what Quality › SOP Rules
          takes its rules from.
        </li>
      </ul>
    </HelpSection>
  </>
);

export default KarkunDocumentRevisionHelp;
