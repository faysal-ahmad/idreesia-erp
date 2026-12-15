import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  visitorId: {
    type: String,
  },
  // The booth that issued the stay's card; none on stays from before booths.
  boothId: {
    type: String,
    optional: true,
  },
  // e.g. `NS-2612-0042`; none on stays from before they were numbered.
  cardNumber: {
    type: String,
    optional: true,
  },
  fromDate: {
    type: Date,
  },
  toDate: {
    type: Date,
  },
  numOfDays: {
    type: Number,
  },
  stayReason: {
    type: String,
    optional: true,
  },
  stayAllowedBy: {
    type: String,
    optional: true,
  },
  dutyId: {
    type: String,
    optional: true,
  },
  shiftId: {
    type: String,
    optional: true,
  },
  cancelledDate: {
    type: Date,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
