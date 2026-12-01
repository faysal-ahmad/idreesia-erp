import SimpleSchema from 'simpl-schema';

import {
  EMPLOYMENT_STATUSES,
  WORKING_DAYS,
} from 'meteor/idreesia-common/constants/hr/employment';

import BenefitLine from '../hr/benefit-line';

export default new SimpleSchema({
  jobId: {
    type: String,
    optional: true,
  },
  // The days this employee works. Missing means every day.
  workingDays: {
    type: Array,
    optional: true,
  },
  'workingDays.$': {
    type: String,
    allowedValues: [...WORKING_DAYS],
  },
  // The Multan karkun HR checks with (e.g. before approving leave).
  // Informational only: it grants that person nothing.
  reportsToPersonId: {
    type: String,
    optional: true,
  },
  employmentStatus: {
    type: String,
    allowedValues: [...EMPLOYMENT_STATUSES],
    optional: true,
  },
  // Start of the current employment period; earlier periods are in
  // hr-employment-events.
  employmentStartDate: {
    type: Date,
    optional: true,
  },
  employmentEndDate: {
    type: Date,
    optional: true,
  },
  probationEndDate: {
    type: Date,
    optional: true,
  },
  confirmationDate: {
    type: Date,
    optional: true,
  },
  // The employee's current pay. Changes are pay-changed events in
  // hr-employment-events, each effective from a salary month.
  salary: {
    type: Number,
    min: 0,
    optional: true,
  },
  benefits: {
    type: Array,
    optional: true,
  },
  'benefits.$': {
    type: BenefitLine,
  },
  bankAccountDetails: {
    type: String,
    optional: true,
  },
  // The barcode on the person's current card. Generating a new card replaces
  // it, so earlier cards stop working.
  cardBarcodeId: {
    type: String,
    optional: true,
  },
  cardBarcodeGeneratedAt: {
    type: Date,
    optional: true,
  },
});
