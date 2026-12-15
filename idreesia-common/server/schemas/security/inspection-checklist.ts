import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// What a booth or area inspection checks (Administration → Inspection Checklists).
export default new SimpleSchema({
  name: { type: String },
  items: { type: Array },
  'items.$': { type: Object },
  'items.$._id': { type: String },
  'items.$.title': { type: String },
  'items.$.guidance': { type: String, optional: true },
  isActive: { type: Boolean },
})
  .extend(identifiable)
  .extend(timestamps);
