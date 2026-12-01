import SimpleSchema from 'simpl-schema';

import { BENEFIT_PAYMENTS } from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// A kind of standing monthly benefit (Rashan Madad, ...). Employees get an
// amount of each on their pay; salary rows keep a snapshot for the month.
export default new SimpleSchema({
  name: {
    type: String,
  },
  // with-salary: added to the net payment. separate: paid on its own receipt.
  payment: {
    type: String,
    allowedValues: [...BENEFIT_PAYMENTS],
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
