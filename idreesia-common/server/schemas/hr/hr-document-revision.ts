import SimpleSchema from 'simpl-schema';

import {
  HR_DOCUMENT_REVISION_STATUSES,
  MAX_HR_DOCUMENT_CONTENT_LENGTH,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// One revision of a controlled document: its Markdown content, and/or its
// files (HR files with owner type document-revision). Both can only change
// while it is a draft.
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
  // The document text, in Markdown.
  content: {
    type: String,
    optional: true,
    max: MAX_HR_DOCUMENT_CONTENT_LENGTH,
  },
  status: {
    type: String,
    allowedValues: [...HR_DOCUMENT_REVISION_STATUSES],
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
