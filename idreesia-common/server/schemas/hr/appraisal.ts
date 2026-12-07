import SimpleSchema from 'simpl-schema';

import {
  ACKNOWLEDGEMENT_METHODS,
  APPRAISAL_STATUSES,
  APPRAISAL_TYPES,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// One employee's appraisal for a period. The template's criteria and rating
// labels are copied when it is created.
export default new SimpleSchema({
  personId: {
    type: String,
  },
  templateId: {
    type: String,
  },
  templateName: {
    type: String,
  },
  type: {
    type: String,
    allowedValues: [...APPRAISAL_TYPES],
  },
  periodFrom: {
    type: Date,
  },
  periodTo: {
    type: Date,
  },
  // Who appraised them (informational); defaults to whom they report to.
  reviewerPersonId: {
    type: String,
    optional: true,
  },
  ratingLabels: {
    type: Array,
  },
  'ratingLabels.$': {
    type: String,
  },
  ratings: {
    type: Array,
  },
  'ratings.$': {
    type: Object,
  },
  'ratings.$.criterionId': {
    type: String,
  },
  'ratings.$.title': {
    type: String,
  },
  'ratings.$.description': {
    type: String,
    optional: true,
  },
  'ratings.$.weight': {
    type: Number,
    optional: true,
  },
  'ratings.$.rating': {
    type: SimpleSchema.Integer,
    min: 1,
    max: 5,
    optional: true,
  },
  'ratings.$.comments': {
    type: String,
    optional: true,
  },
  // The weighted average of the ratings, worked out when submitted.
  overallRating: {
    type: Number,
    optional: true,
  },
  strengths: {
    type: String,
    optional: true,
  },
  improvements: {
    type: String,
    optional: true,
  },
  // Courses the appraisal recommends; they show in training needs.
  recommendedCourseIds: {
    type: Array,
    optional: true,
  },
  'recommendedCourseIds.$': {
    type: String,
  },
  status: {
    type: String,
    allowedValues: [...APPRAISAL_STATUSES],
  },
  submittedAt: { type: Date, optional: true },
  submittedBy: { type: String, optional: true },
  returnedAt: { type: Date, optional: true },
  returnedBy: { type: String, optional: true },
  returnReason: { type: String, optional: true },
  reviewedAt: { type: Date, optional: true },
  reviewedBy: { type: String, optional: true },
  reviewerComments: { type: String, optional: true },
  acknowledgedAt: { type: Date, optional: true },
  ackMethod: {
    type: String,
    allowedValues: [...ACKNOWLEDGEMENT_METHODS],
    optional: true,
  },
  ackRecordedBy: { type: String, optional: true },
  employeeComments: { type: String, optional: true },
  closedAt: { type: Date, optional: true },
  closedBy: { type: String, optional: true },
  cancelledAt: { type: Date, optional: true },
  cancelledBy: { type: String, optional: true },
  cancellationReason: { type: String, optional: true },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
