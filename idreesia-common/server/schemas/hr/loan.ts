import SimpleSchema from 'simpl-schema';

import {
  LOAN_STATUSES,
  LOAN_TYPES,
} from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// A loan or salary advance given to an employee (the person, never the job).
// Its balance is never stored: it is computed from hr-loan-transactions.
export default new SimpleSchema({
  personId: {
    type: String,
  },
  loanType: {
    type: String,
    allowedValues: [...LOAN_TYPES],
  },
  amount: {
    type: Number,
    min: 0,
  },
  // Deducted from each salary from startMonth on (MM-yyyy), capped at the
  // outstanding balance.
  installmentAmount: {
    type: Number,
    min: 0,
  },
  // Set when the loan is disbursed, if not given with the request.
  startMonth: {
    type: String,
    optional: true,
  },
  reason: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...LOAN_STATUSES],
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
  // The day the money was paid out.
  disbursedOn: {
    type: Date,
    optional: true,
  },
  disbursedBy: {
    type: String,
    optional: true,
  },
  settledOn: {
    type: Date,
    optional: true,
  },
  writtenOffAt: {
    type: Date,
    optional: true,
  },
  writtenOffBy: {
    type: String,
    optional: true,
  },
  // Carried over from the running balances on old salary rows.
  isLegacy: {
    type: Boolean,
    optional: true,
  },
  version: {
    type: SimpleSchema.Integer,
  },
})
  .extend(identifiable)
  .extend(timestamps);
