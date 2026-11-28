import SimpleSchema from 'simpl-schema';

import {
  LOAN_TRANSACTION_SOURCES,
  LOAN_TRANSACTION_TYPES,
} from 'meteor/idreesia-common/constants/hr/payments';

import { identifiable, timestamps } from '../common';

// One entry in a loan's ledger. Amounts are always positive; the type says
// which way they move the balance (an adjustment carries its own sign).
export default new SimpleSchema({
  loanId: {
    type: String,
  },
  personId: {
    type: String,
  },
  // The salary month it belongs to (MM-yyyy).
  month: {
    type: String,
  },
  date: {
    type: Date,
  },
  // Positive, except an adjustment, which is signed.
  amount: {
    type: Number,
  },
  type: {
    type: String,
    allowedValues: [...LOAN_TRANSACTION_TYPES],
  },
  source: {
    type: String,
    allowedValues: [...LOAN_TRANSACTION_SOURCES],
  },
  // The salary row a salary repayment was deducted on.
  salaryId: {
    type: String,
    optional: true,
  },
  // The approved write-off a write-off entry came from.
  writeOffId: {
    type: String,
    optional: true,
  },
  remarks: {
    type: String,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
