import SimpleSchema from 'simpl-schema';

import {
  VehicleTypes,
  VisitorCardStatus,
  VisitorCardTypes,
} from 'meteor/idreesia-common/constants/security';

import { identifiable, timestamps } from '../common';

/**
 * A baggage or parking card printed for a visitor against something Security
 * stored. The card's barcode is its _id. The rules that tie the fields
 * together (vehicle fields only on parking, baggage details and location only
 * on baggage, a location required on new baggage cards)
 * live in business logic.
 */
export default new SimpleSchema({
  visitorId: {
    type: String,
  },
  cardType: {
    type: String,
    allowedValues: Object.values(VisitorCardTypes),
  },
  // The booth the card was issued at; none on cards from before every card had one.
  boothId: {
    type: String,
    optional: true,
  },
  // e.g. `BAG-2612-0042`; none on cards from before they were numbered.
  cardNumber: {
    type: String,
    optional: true,
  },
  baggageDetails: {
    type: String,
    optional: true,
  },
  // Where the bags were put away, e.g. `Rack 3, Shelf B`; none on cards from before it was recorded.
  bagLocation: {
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
  // Object storage key of the photo of the baggage or the vehicle (optional).
  imageKey: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: Object.values(VisitorCardStatus),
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
  // When someone other than the visitor collected what was stored: whichever
  // of their name, CNIC and photo was taken (all optional).
  returnedToName: {
    type: String,
    optional: true,
  },
  returnedToCnicNumber: {
    type: String,
    optional: true,
  },
  returnedToImageKey: {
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
