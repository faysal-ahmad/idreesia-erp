import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  name: {
    type: String,
  },
  urduName: {
    type: String,
    optional: true,
  },
  description: {
    type: String,
    optional: true,
  },
  // Time of day the job starts and ends (Karachi), stored like a duty
  // shift's. A kiosk check-in is judged present or late from the start.
  startTime: {
    type: String,
    optional: true,
  },
  endTime: {
    type: String,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
