import SimpleSchema from 'simpl-schema';

import { BONUS_BASES } from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// A kind of bonus (Eid ul Fitr, ...). Its basis and value are copied onto each new run.
export default new SimpleSchema({
  name: {
    type: String,
  },
  defaultBasis: {
    type: String,
    allowedValues: [...BONUS_BASES],
  },
  defaultValue: {
    type: Number,
    min: 0,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
