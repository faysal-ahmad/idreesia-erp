import SimpleSchema from 'simpl-schema';

import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';

import { identifiable, timestamps } from '../common';

/** A security booth: a place that issues one kind of card - night stay, baggage or parking. */
export default new SimpleSchema({
  name: {
    type: String,
  },
  // Entered by hand; starts the number of every card the booth issues.
  code: {
    type: String,
  },
  boothType: {
    type: String,
    allowedValues: Object.values(SecurityBoothTypes),
  },
})
  .extend(identifiable)
  .extend(timestamps);
