import SimpleSchema from 'simpl-schema';

import {
  DISCIPLINARY_STATUSES,
  DISCIPLINARY_TYPES,
} from 'meteor/idreesia-common/constants/hr/qms';

import { identifiable, timestamps } from '../common';

// A warning, show cause notice or suspension given to an employee.
export default new SimpleSchema({
  personId: {
    type: String,
  },
  type: {
    type: String,
    allowedValues: [...DISCIPLINARY_TYPES],
  },
  issuedOn: {
    type: Date,
  },
  reason: {
    type: String,
  },
  outcome: {
    type: String,
    optional: true,
  },
  // The NCR it came from, if any.
  ncrId: {
    type: String,
    optional: true,
  },
  status: {
    type: String,
    allowedValues: [...DISCIPLINARY_STATUSES],
  },
  closedOn: {
    type: Date,
    optional: true,
  },
  closedBy: {
    type: String,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
