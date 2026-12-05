import SimpleSchema from 'simpl-schema';

import {
  AUDIT_AUTO_CHECKS,
  AUDIT_FINDING_RESULTS,
  HR_AUDIT_STATUSES,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// An internal HR audit: the checklist items (copied when planned) and what was found.
export default new SimpleSchema({
  auditNo: {
    type: String,
  },
  title: {
    type: String,
  },
  checklistId: {
    type: String,
  },
  checklistName: {
    type: String,
  },
  auditDate: {
    type: Date,
  },
  auditorPersonId: {
    type: String,
    optional: true,
  },
  // The jobs it covers; empty for every job.
  jobIds: {
    type: Array,
  },
  'jobIds.$': {
    type: String,
  },
  status: {
    type: String,
    allowedValues: [...HR_AUDIT_STATUSES],
  },
  findings: {
    type: Array,
  },
  'findings.$': {
    type: Object,
  },
  'findings.$._id': {
    type: String,
  },
  'findings.$.itemId': {
    type: String,
    optional: true,
  },
  'findings.$.title': {
    type: String,
  },
  'findings.$.guidance': {
    type: String,
    optional: true,
  },
  'findings.$.autoCheck': {
    type: String,
    optional: true,
    allowedValues: [...AUDIT_AUTO_CHECKS],
  },
  'findings.$.result': {
    type: String,
    optional: true,
    allowedValues: [...AUDIT_FINDING_RESULTS],
  },
  'findings.$.notes': {
    type: String,
    optional: true,
  },
  // Who an automatic check found.
  'findings.$.affectedPersonIds': {
    type: Array,
    optional: true,
  },
  'findings.$.affectedPersonIds.$': {
    type: String,
  },
  'findings.$.ncrId': {
    type: String,
    optional: true,
  },
  startedAt: {
    type: Date,
    optional: true,
  },
  startedBy: {
    type: String,
    optional: true,
  },
  completedAt: {
    type: Date,
    optional: true,
  },
  completedBy: {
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
