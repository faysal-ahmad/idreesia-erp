import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// One employee's bonus in a bonus run.
export default new SimpleSchema({
  runId: {
    type: String,
  },
  personId: {
    type: String,
  },
  amount: {
    type: Number,
    min: 0,
  },
  // The monthly salary a salary-multiple amount came from.
  basisSalary: {
    type: Number,
    optional: true,
  },
  jobId: {
    type: String,
    optional: true,
  },
  remarks: {
    type: String,
    optional: true,
  },
  // The salary row a with-salary bonus was added to.
  salaryId: {
    type: String,
    optional: true,
  },
  paidOn: {
    type: Date,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
