import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// Changes to a job's employee roster for one future date: employees added
// for the day (from any job) and employees given the day off.
export default new SimpleSchema({
  jobId: {
    type: String,
  },
  date: {
    type: String,
  },
  addedEmployeeIds: {
    type: Array,
    optional: true,
  },
  'addedEmployeeIds.$': {
    type: String,
  },
  absentEmployeeIds: {
    type: Array,
    optional: true,
  },
  'absentEmployeeIds.$': {
    type: String,
  },
})
  .extend(identifiable)
  .extend(timestamps);
