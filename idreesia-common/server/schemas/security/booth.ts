import SimpleSchema from 'simpl-schema';

import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';

import { identifiable, timestamps } from '../common';

/** A security booth: a place that issues one kind of night stay card or token. */
export default new SimpleSchema({
  name: {
    type: String,
  },
  boothType: {
    type: String,
    allowedValues: Object.values(SecurityBoothTypes),
  },
})
  .extend(identifiable)
  .extend(timestamps);
