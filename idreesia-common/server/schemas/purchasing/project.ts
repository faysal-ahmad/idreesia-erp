import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// A project groups requisitions (and so everything bought through them) for
// reporting. Requisitions point at their project; nothing else does.
export default new SimpleSchema({
  name: { type: String },
  description: { type: String, optional: true },
  budget: { type: Number, optional: true, min: 0 },
  startDate: { type: Date, optional: true },
  endDate: { type: Date, optional: true },
  status: { type: String, allowedValues: ['active', 'closed'] },
  version: { type: SimpleSchema.Integer },
})
  .extend(identifiable)
  .extend(timestamps);
