import SimpleSchema from 'simpl-schema';

import {
  SECURITY_DRILL_OUTCOMES,
  SECURITY_DRILL_TYPES,
} from 'meteor/idreesia-common/constants/security/qms';

import { identifiable, timestamps } from '../common';

// A drill that was held: what kind, where, how it went. Problems it showed
// are raised as procedure breach incidents.
export default new SimpleSchema({
  drillNo: { type: String },
  drillType: { type: String, allowedValues: [...SECURITY_DRILL_TYPES] },
  title: { type: String },
  eventId: { type: String, optional: true },
  areaId: { type: String, optional: true },
  conductedAt: { type: Date },
  coordinatorPersonId: { type: String, optional: true },
  participants: { type: SimpleSchema.Integer, optional: true },
  durationMinutes: { type: SimpleSchema.Integer, optional: true },
  observations: { type: String, optional: true },
  outcome: { type: String, allowedValues: [...SECURITY_DRILL_OUTCOMES] },
  // The incidents raised from it.
  incidentIds: { type: Array },
  'incidentIds.$': { type: String },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
