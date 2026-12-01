import SimpleSchema from 'simpl-schema';

import { approvable, identifiable, timestamps } from '../common';
import BenefitLine from './benefit-line';

export default new SimpleSchema({
  karkunId: {
    type: String,
  },
  jobId: {
    type: String,
    optional: true,
  },
  month: {
    type: String,
    optional: true,
  },
  salary: {
    type: Number,
    optional: true,
  },
  openingLoan: {
    type: Number,
    optional: true,
  },
  loanDeduction: {
    type: Number,
    optional: true,
  },
  newLoan: {
    type: Number,
    optional: true,
  },
  closingLoan: {
    type: Number,
    optional: true,
  },
  otherDeduction: {
    type: Number,
    optional: true,
  },
  arrears: {
    type: Number,
    optional: true,
  },
  netPayment: {
    type: Number,
    optional: true,
  },
  // What was deducted for each loan; loanDeduction is their total. The
  // opening/new/closing loan fields are snapshots of the person's total loan
  // balance, computed from the loan ledger.
  loanDeductions: {
    type: Array,
    optional: true,
  },
  'loanDeductions.$': {
    type: new SimpleSchema({
      loanId: { type: String },
      amount: { type: Number, min: 0 },
    }),
  },
  // The employee's benefits for the month (a snapshot of their pay). Those
  // paid with salary are added to netPayment.
  benefits: {
    type: Array,
    optional: true,
  },
  'benefits.$': {
    type: BenefitLine,
  },
  // Bonuses from with-salary bonus runs, added to netPayment.
  bonuses: {
    type: Array,
    optional: true,
  },
  'bonuses.$': {
    type: new SimpleSchema({
      bonusId: { type: String },
      runId: { type: String },
      name: { type: String },
      amount: { type: Number, min: 0 },
    }),
  },
})
  .extend(approvable)
  .extend(identifiable)
  .extend(timestamps);
