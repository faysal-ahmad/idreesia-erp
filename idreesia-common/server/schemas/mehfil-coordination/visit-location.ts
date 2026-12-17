import SimpleSchema from 'simpl-schema';

import { VISIT_LOCATION_STATUSES } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import { identifiable, timestamps } from '../common';

// A city or mehfil visited on a visit: who to meet there, and the notes.
export default new SimpleSchema({
  visitId: { type: String },
  // An org location: a city or a mehfil.
  locationId: { type: String },
  // Calendar date (YYYY-MM-DD) and, optionally, the time (HH:mm).
  visitDate: { type: String },
  visitTime: { type: String, optional: true },
  people: { type: Array },
  'people.$': { type: Object },
  'people.$.personId': { type: String },
  // Not set until it is recorded whether they were met.
  'people.$.met': { type: Boolean, optional: true },
  // People met who are not karkuns, as text.
  othersMet: { type: String, optional: true },
  remarks: { type: String, optional: true },
  status: { type: String, allowedValues: [...VISIT_LOCATION_STATUSES] },
  skipReason: { type: String, optional: true },
  notes: { type: String, optional: true },
  notesUpdatedAt: { type: Date, optional: true },
  notesUpdatedBy: { type: String, optional: true },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
