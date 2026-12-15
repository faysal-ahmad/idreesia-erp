import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// What an event's incidents taught: one per event, its _id the event's.
export default new SimpleSchema({
  lessonsLearned: { type: String, optional: true },
})
  .extend(identifiable)
  .extend(timestamps);
