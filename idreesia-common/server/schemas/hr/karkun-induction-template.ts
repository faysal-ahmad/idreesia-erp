import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// The checklist HR takes karkuns on some duties through. A template with no
// duties is the default, for karkuns whose duties have no template of their own.
export default new SimpleSchema({
  name: {
    type: String,
  },
  dutyIds: {
    type: Array,
  },
  'dutyIds.$': {
    type: String,
  },
  items: {
    type: Array,
  },
  'items.$': {
    type: Object,
  },
  'items.$._id': {
    type: String,
  },
  'items.$.title': {
    type: String,
  },
  // A karkun document to acknowledge, or a karkun training course to attend, if the item is one.
  'items.$.documentId': {
    type: String,
    optional: true,
  },
  'items.$.courseId': {
    type: String,
    optional: true,
  },
  isActive: {
    type: Boolean,
  },
})
  .extend(identifiable)
  .extend(timestamps);
