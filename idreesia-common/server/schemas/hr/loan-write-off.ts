import SimpleSchema from 'simpl-schema';

import { LOAN_WRITE_OFF_STATUSES } from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// A request to write off some or all of a loan's outstanding balance.
export default new SimpleSchema({
  loanId: {
    type: String,
  },
  personId: {
    type: String,
  },
  amount: {
    type: Number,
    min: 0,
  },
  reason: {
    type: String,
  },
  status: {
    type: String,
    allowedValues: [...LOAN_WRITE_OFF_STATUSES],
  },
  approvedAt: {
    type: Date,
    optional: true,
  },
  approvedBy: {
    type: String,
    optional: true,
  },
  rejectedAt: {
    type: Date,
    optional: true,
  },
  rejectedBy: {
    type: String,
    optional: true,
  },
  rejectionReason: {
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
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
