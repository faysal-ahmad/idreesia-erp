import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

/** A zone of the premises - a gate, a hall, a parking lot (Administration → Security Areas). */
export default new SimpleSchema({
  name: {
    type: String,
  },
  description: {
    type: String,
    optional: true,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
