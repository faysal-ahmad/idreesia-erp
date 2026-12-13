import SimpleSchema from 'simpl-schema';

import {
  VehicleTypes,
  VisitorTokenStatus,
  VisitorTokenTypes,
} from 'meteor/idreesia-common/constants/security';

import { identifiable, timestamps } from '../common';

/**
 * A bag or parking token handed to a visitor against something Security
 * stored. The rules that tie the fields together (vehicle fields only on
 * parking, baggage details only on bags) live in business logic.
 */
export default new SimpleSchema({
  visitorId: {
    type: String,
  },
  tokenType: {
    type: String,
    allowedValues: Object.values(VisitorTokenTypes),
  },
  // Stored normalised - see normalizeTokenNumber.
  tokenNumber: {
    type: String,
  },
  baggageDetails: {
    type: String,
    optional: true,
  },
  vehicleType: {
    type: String,
    allowedValues: Object.values(VehicleTypes),
    optional: true,
  },
  registrationNumber: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: Object.values(VisitorTokenStatus),
  },
  issuedAt: {
    type: Date,
  },
  // Kept apart from createdBy/updatedBy, which a later return or cancel changes.
  issuedBy: {
    type: String,
  },
  returnedAt: {
    type: Date,
    optional: true,
  },
  returnedBy: {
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
})
  .extend(identifiable)
  .extend(timestamps);
