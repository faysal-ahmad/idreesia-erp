import SimpleSchema from 'simpl-schema';

import { VISIT_ACTION_ITEM_STATUSES } from 'meteor/idreesia-common/constants/mehfil-coordination-visits';

import { identifiable, timestamps } from '../common';

// Something agreed at a location on a visit, to be done by someone.
export default new SimpleSchema({
  visitId: { type: String },
  visitLocationId: { type: String },
  // The org location of the visit location, kept here to filter by.
  locationId: { type: String },
  title: { type: String },
  description: { type: String, optional: true },
  assigneeId: { type: String, optional: true },
  // Calendar date (YYYY-MM-DD).
  dueDate: { type: String, optional: true },
  status: { type: String, allowedValues: [...VISIT_ACTION_ITEM_STATUSES] },
  completedAt: { type: Date, optional: true },
  completedBy: { type: String, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);
