import SimpleSchema from 'simpl-schema';

import {
  KARKUN_DOCUMENT_REVISION_STATUSES,
  MAX_KARKUN_DOCUMENT_CONTENT_LENGTH,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// One revision of a karkun document: its Markdown text in English (required
// to submit) and Urdu (optional). The text can only change while it is a
// draft.
export default new SimpleSchema({
  documentId: {
    type: String,
  },
  revisionNo: {
    type: SimpleSchema.Integer,
    min: 1,
  },
  changeSummary: {
    type: String,
    optional: true,
  },
  // The document text in English, in Markdown. The English text is the
  // reference version (and the one used by AI search).
  englishContent: {
    type: String,
    optional: true,
    max: MAX_KARKUN_DOCUMENT_CONTENT_LENGTH,
  },
  // The document text in Urdu, in Markdown.
  urduContent: {
    type: String,
    optional: true,
    max: MAX_KARKUN_DOCUMENT_CONTENT_LENGTH,
  },
  // When each language's text last changed, to tell when Urdu is behind English.
  englishUpdatedAt: {
    type: Date,
    optional: true,
  },
  urduUpdatedAt: {
    type: Date,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...KARKUN_DOCUMENT_REVISION_STATUSES],
  },
  submittedAt: {
    type: Date,
    optional: true,
  },
  submittedBy: {
    type: String,
    optional: true,
  },
  // Set when a submitted revision was returned to draft.
  returnedAt: {
    type: Date,
    optional: true,
  },
  returnedBy: {
    type: String,
    optional: true,
  },
  returnReason: {
    type: String,
    optional: true,
  },
  approvedAt: {
    type: Date,
    optional: true,
  },
  approvedBy: {
    type: String,
    optional: true,
  },
  effectiveDate: {
    type: Date,
    optional: true,
  },
  supersededAt: {
    type: Date,
    optional: true,
  },
  withdrawnAt: {
    type: Date,
    optional: true,
  },
  withdrawnBy: {
    type: String,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
