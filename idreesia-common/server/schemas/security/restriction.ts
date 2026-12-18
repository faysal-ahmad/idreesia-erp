import SimpleSchema from 'simpl-schema';

import {
  SECURITY_RESTRICTION_SCOPES,
  SECURITY_RESTRICTION_STATUSES,
  SECURITY_RESTRICTION_TYPES,
} from 'meteor/idreesia-common/constants/security/restrictions';

import { identifiable, timestamps } from '../common';

// An entry on the ban / watch list: a person on record, or anyone else by
// name, CNIC and phone.
export default new SimpleSchema({
  // A person on record (visitor, karkun or employee); otherwise the name and details below.
  personId: { type: String, optional: true },
  name: { type: String, optional: true },
  cnicNumber: { type: String, optional: true },
  phoneNumber: { type: String, optional: true },
  // Normalised for matching: the CNIC's 13 digits, the phone's last 10. For a
  // person on record, taken from their record when the entry is saved.
  cnicDigits: { type: String, optional: true },
  phoneDigits: { type: Array, optional: true },
  'phoneDigits.$': { type: String },

  type: { type: String, allowedValues: [...SECURITY_RESTRICTION_TYPES] },
  reason: { type: String },
  scope: { type: String, allowedValues: [...SECURITY_RESTRICTION_SCOPES] },
  incidentIds: { type: Array },
  'incidentIds.$': { type: String },
  effectiveFrom: { type: Date },
  // Empty: until lifted.
  effectiveTo: { type: Date, optional: true },

  status: { type: String, allowedValues: [...SECURITY_RESTRICTION_STATUSES] },
  liftedAt: { type: Date, optional: true },
  liftedBy: { type: String, optional: true },
  liftedReason: { type: String, optional: true },

  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
