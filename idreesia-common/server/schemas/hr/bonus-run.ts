import SimpleSchema from 'simpl-schema';

import {
  BONUS_BASES,
  BONUS_PAYMENT_MODES,
  BONUS_RUN_STATUSES,
} from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// A batch of bonuses, e.g. "Eid ul Fitr 2027": one line per employee in
// hr-bonuses.
export default new SimpleSchema({
  name: {
    type: String,
  },
  bonusTypeId: {
    type: String,
  },
  // MM-yyyy. Everyone employed in this month gets a line.
  month: {
    type: String,
  },
  basis: {
    type: String,
    allowedValues: [...BONUS_BASES],
  },
  // The salary multiple, or the fixed amount.
  value: {
    type: Number,
    min: 0,
  },
  paymentMode: {
    type: String,
    allowedValues: [...BONUS_PAYMENT_MODES],
  },
  // MM-yyyy; the salary month a with-salary run is paid in.
  salaryMonth: {
    type: String,
    optional: true,
  },
  remarks: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...BONUS_RUN_STATUSES],
  },
  submittedAt: {
    type: Date,
    optional: true,
  },
  submittedBy: {
    type: String,
    optional: true,
  },
  // Set when a submitted run was returned to draft.
  returnedAt: {
    type: Date,
    optional: true,
  },
  returnedBy: {
    type: String,
    optional: true,
  },
  returnReason: {
    type: String,
    optional: true,
  },
  approvedAt: {
    type: Date,
    optional: true,
  },
  approvedBy: {
    type: String,
    optional: true,
  },
  paidOn: {
    type: Date,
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
