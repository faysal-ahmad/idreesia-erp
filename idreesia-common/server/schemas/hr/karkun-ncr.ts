import SimpleSchema from 'simpl-schema';

import {
  KARKUN_NCR_SEVERITIES,
  KARKUN_NCR_SOURCES,
  KARKUN_NCR_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';

import { identifiable, timestamps } from '../common';

// A nonconformance about a duty (or a karkun on it), its root cause, the
// corrective actions and their verification.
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
  dutyId: {
    type: String,
    optional: true,
  },
  // A location of that duty.
  locationId: {
    type: String,
    optional: true,
  },
  // The karkun it is about, if any.
  personId: {
    type: String,
    optional: true,
  },
  source: {
    type: String,
    allowedValues: [...KARKUN_NCR_SOURCES],
  },
  // The record it came from, e.g. the audit.
  sourceRefId: {
    type: String,
    optional: true,
  },
  severity: {
    type: String,
    allowedValues: [...KARKUN_NCR_SEVERITIES],
  },
  description: {
    type: String,
  },
  rootCause: {
    type: String,
    optional: true,
  },
  // Hidden from everyone without the restricted permission (e.g. conduct concerns).
  isRestricted: {
    type: Boolean,
  },
  status: {
    type: String,
    allowedValues: [...KARKUN_NCR_STATUSES],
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
