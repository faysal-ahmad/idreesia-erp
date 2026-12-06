import SimpleSchema from 'simpl-schema';

import {
  KARKUN_DOCUMENT_CATEGORIES,
  KARKUN_DOCUMENT_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A controlled document for karkuns (policy, SOP, duty briefing...). Its content lives in its
// revisions; the current one is the latest approved revision.
export default new SimpleSchema({
  documentNo: {
    type: String,
  },
  title: {
    type: String,
  },
  category: {
    type: String,
    allowedValues: [...KARKUN_DOCUMENT_CATEGORIES],
  },
  description: {
    type: String,
    optional: true,
  },
  // Who answers for keeping it up to date.
  ownerPersonId: {
    type: String,
    optional: true,
  },
  reviewIntervalMonths: {
    type: SimpleSchema.Integer,
    min: 1,
  },
  currentRevisionId: {
    type: String,
    optional: true,
  },
  effectiveDate: {
    type: Date,
    optional: true,
  },
  reviewDueDate: {
    type: Date,
    optional: true,
  },
  lastReviewedAt: {
    type: Date,
    optional: true,
  },
  lastReviewedBy: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...KARKUN_DOCUMENT_STATUSES],
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
