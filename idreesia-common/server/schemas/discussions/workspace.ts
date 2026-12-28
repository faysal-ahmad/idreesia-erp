import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

export default new SimpleSchema({
  name: {
    type: String,
  },
  metadata: {
    type: Object,
    optional: true,
    blackbox: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
