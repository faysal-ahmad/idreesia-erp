import SimpleSchema from 'simpl-schema';

import { identifiable } from '../common';

// One document per booth code and month, its _id e.g. `BAG-2612`; `seq` is the last number
// handed out.
export default new SimpleSchema({
  seq: { type: SimpleSchema.Integer },
}).extend(identifiable);
