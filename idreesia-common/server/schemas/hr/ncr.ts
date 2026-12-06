import SimpleSchema from 'simpl-schema';

import { NCR_SEVERITIES, NCR_SOURCES, NCR_STATUSES } from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A nonconformance, its root cause, the corrective actions and their verification.
export default new SimpleSchema({
  ncrNo: {
    type: String,
  },
  title: {
    type: String,
  },
  raisedOn: {
    type: Date,
  },
  personId: {
    type: String,
    optional: true,
  },
  jobId: {
    type: String,
    optional: true,
  },
  source: {
    type: String,
    allowedValues: [...NCR_SOURCES],
  },
  // The record it came from, e.g. the audit.
  sourceRefId: {
    type: String,
    optional: true,
  },
  severity: {
    type: String,
    allowedValues: [...NCR_SEVERITIES],
  },
  description: {
    type: String,
  },
  rootCause: {
    type: String,
    optional: true,
  },
  // Hidden from everyone without the restricted permission (e.g. grievances).
  isRestricted: {
    type: Boolean,
  },
  status: {
    type: String,
    allowedValues: [...NCR_STATUSES],
  },
  actions: {
    type: Array,
  },
  'actions.$': {
    type: Object,
  },
  'actions.$._id': {
    type: String,
  },
  'actions.$.description': {
    type: String,
  },
  'actions.$.ownerPersonId': {
    type: String,
    optional: true,
  },
  'actions.$.dueDate': {
    type: Date,
  },
  'actions.$.completedOn': {
    type: Date,
    optional: true,
  },
  'actions.$.completedBy': {
    type: String,
    optional: true,
  },
  'actions.$.remarks': {
    type: String,
    optional: true,
  },
  // Every verification, oldest first; an ineffective one reopened the actions.
  verifications: {
    type: Array,
  },
  'verifications.$': {
    type: Object,
  },
  'verifications.$.effective': {
    type: Boolean,
  },
  'verifications.$.remarks': {
    type: String,
    optional: true,
  },
  'verifications.$.verifiedOn': {
    type: Date,
  },
  'verifications.$.verifiedBy': {
    type: String,
  },
  closedAt: {
    type: Date,
    optional: true,
  },
  closedBy: {
    type: String,
    optional: true,
  },
  cancelledAt: {
    type: Date,
    optional: true,
  },
  cancelledBy: {
    type: String,
    optional: true,
  },
  cancellationReason: {
    type: String,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
