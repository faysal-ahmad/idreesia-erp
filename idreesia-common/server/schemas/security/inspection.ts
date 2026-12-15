import SimpleSchema from 'simpl-schema';

import {
  SECURITY_INSPECTION_RESULTS,
  SECURITY_INSPECTION_STATUSES,
} from 'meteor/idreesia-common/constants/security/qms';

import { identifiable, timestamps } from '../common';

// An inspection of a booth or an area: the checklist items (copied when
// planned) and what was found.
export default new SimpleSchema({
  inspectionNo: { type: String },
  title: { type: String },
  checklistId: { type: String },
  checklistName: { type: String },
  inspectionDate: { type: Date },
  inspectorPersonId: { type: String, optional: true },
  boothId: { type: String, optional: true },
  areaId: { type: String, optional: true },
  eventId: { type: String, optional: true },
  status: { type: String, allowedValues: [...SECURITY_INSPECTION_STATUSES] },
  findings: { type: Array },
  'findings.$': { type: Object },
  'findings.$._id': { type: String },
  'findings.$.itemId': { type: String, optional: true },
  'findings.$.title': { type: String },
  'findings.$.guidance': { type: String, optional: true },
  'findings.$.result': {
    type: String,
    optional: true,
    allowedValues: [...SECURITY_INSPECTION_RESULTS],
  },
  'findings.$.notes': { type: String, optional: true },
  // The procedure breach incident raised from a failed item.
  'findings.$.incidentId': { type: String, optional: true },
  startedAt: { type: Date, optional: true },
  startedBy: { type: String, optional: true },
  completedAt: { type: Date, optional: true },
  completedBy: { type: String, optional: true },
  cancelledAt: { type: Date, optional: true },
  cancelledBy: { type: String, optional: true },
  cancellationReason: { type: String, optional: true },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
