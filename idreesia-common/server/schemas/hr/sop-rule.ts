import SimpleSchema from 'simpl-schema';

import {
  SOP_CHECK_TYPES,
  SOP_RULE_KINDS,
  SOP_RULE_STATUSES,
} from 'meteor/idreesia-common/constants/hr/sop-rules';

import { identifiable, timestamps } from '../common';

// A checkable rule taken from an approved SOP: a standard check or a query
// whose rows are the findings. Approved rules are checked every night.
export default new SimpleSchema({
  documentId: {
    type: String,
  },
  revisionId: {
    type: String,
  },
  title: {
    type: String,
    max: 200,
  },
  clause: {
    type: String,
    optional: true,
    max: 2000,
  },
  description: {
    type: String,
    optional: true,
    max: 2000,
  },
  kind: {
    type: String,
    allowedValues: [...SOP_RULE_KINDS],
  },
  checkType: {
    type: String,
    optional: true,
    allowedValues: [...SOP_CHECK_TYPES],
  },
  params: {
    type: Object,
    optional: true,
  },
  'params.jobIds': {
    type: Array,
    optional: true,
  },
  'params.jobIds.$': {
    type: String,
  },
  'params.documentId': {
    type: String,
    optional: true,
  },
  'params.courseId': {
    type: String,
    optional: true,
  },
  'params.months': {
    type: SimpleSchema.Integer,
    optional: true,
  },
  'params.days': {
    type: SimpleSchema.Integer,
    optional: true,
  },
  'params.withinDays': {
    type: SimpleSchema.Integer,
    optional: true,
  },
  'params.severity': {
    type: String,
    optional: true,
  },
  collection: {
    type: String,
    optional: true,
  },
  pipeline: {
    type: String,
    optional: true,
    max: 20000,
  },
  status: {
    type: String,
    allowedValues: [...SOP_RULE_STATUSES],
  },
  fromAi: {
    type: Boolean,
  },
  approvedAt: {
    type: Date,
    optional: true,
  },
  approvedBy: {
    type: String,
    optional: true,
  },
  retiredAt: {
    type: Date,
    optional: true,
  },
  retiredBy: {
    type: String,
    optional: true,
  },
  lastRunAt: {
    type: Date,
    optional: true,
  },
  lastFindingCount: {
    type: SimpleSchema.Integer,
    optional: true,
  },
  lastError: {
    type: String,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
