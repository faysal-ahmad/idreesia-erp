import SimpleSchema from 'simpl-schema';

import {
  SECURITY_LOST_FOUND_KINDS,
  SECURITY_LOST_FOUND_STATUSES,
} from 'meteor/idreesia-common/constants/security/lost-found';

import { identifiable, timestamps } from '../common';

// A lost report or a found item in the lost & found register.
export default new SimpleSchema({
  itemNo: { type: String },
  kind: { type: String, allowedValues: [...SECURITY_LOST_FOUND_KINDS] },
  description: { type: String },
  // When it was lost or found.
  occurredAt: { type: Date },
  reportedAt: { type: Date },
  reportedBy: { type: String },
  eventId: { type: String, optional: true },
  areaId: { type: String, optional: true },
  locationText: { type: String, optional: true },
  // Who lost it, or who found it.
  contactName: { type: String, optional: true },
  contactPhone: { type: String, optional: true },
  contactCnic: { type: String, optional: true },
  // Where a found item is kept meanwhile.
  storedAt: { type: String, optional: true },

  status: { type: String, allowedValues: [...SECURITY_LOST_FOUND_STATUSES] },
  // The item of the other kind it is paired with.
  matchedItemId: { type: String, optional: true },
  matchedAt: { type: Date, optional: true },
  matchedBy: { type: String, optional: true },

  returnedToName: { type: String, optional: true },
  returnedToCnic: { type: String, optional: true },
  returnedToPhone: { type: String, optional: true },
  returnNote: { type: String, optional: true },
  returnedAt: { type: Date, optional: true },
  returnedBy: { type: String, optional: true },

  disposalNote: { type: String, optional: true },
  disposedAt: { type: Date, optional: true },
  disposedBy: { type: String, optional: true },

  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
