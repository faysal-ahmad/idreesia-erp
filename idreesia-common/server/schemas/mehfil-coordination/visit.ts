import SimpleSchema from 'simpl-schema';

import { VISIT_STATUSES } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import { identifiable, timestamps } from '../common';

// A trip of the mehfil coordination team to one or more locations.
export default new SimpleSchema({
  title: { type: String },
  purpose: { type: String, optional: true },
  // Calendar dates (YYYY-MM-DD), both included.
  startDate: { type: String },
  endDate: { type: String },
  travelArrangements: { type: String, optional: true },
  travellers: { type: Array },
  'travellers.$': { type: Object },
  'travellers.$.personId': { type: String },
  'travellers.$.isLead': { type: Boolean },
  status: { type: String, allowedValues: [...VISIT_STATUSES] },
  completedAt: { type: Date, optional: true },
  completedBy: { type: String, optional: true },
  cancelledAt: { type: Date, optional: true },
  cancelledBy: { type: String, optional: true },
  cancellationReason: { type: String, optional: true },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
