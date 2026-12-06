import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// The checklist new employees in some jobs go through. A template with no
// jobs is the default, for jobs without a template of their own.
export default new SimpleSchema({
  name: {
    type: String,
  },
  jobIds: {
    type: Array,
  },
  'jobIds.$': {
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
  // A document to acknowledge, or a course to attend, if the item is one.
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
