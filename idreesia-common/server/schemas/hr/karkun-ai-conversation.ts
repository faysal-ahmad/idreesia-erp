import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// One HR - Karkuns AI assistant chat thread. Only its owner can read it. Kept
// for 90 days after the last message (TTL index on updatedAt, migration 23).
export default new SimpleSchema({
  userId: {
    type: String,
  },
  title: {
    type: String,
  },
  messages: {
    type: Array,
  },
  'messages.$': {
    type: Object,
  },
  'messages.$.role': {
    type: String,
    allowedValues: ['user', 'assistant'],
  },
  'messages.$.content': {
    type: String,
  },
  'messages.$.createdAt': {
    type: Date,
  },
  // The queries behind an answer (collection, pipeline, row count or error).
  // The rows themselves are not stored.
  'messages.$.queries': {
    type: Array,
    optional: true,
  },
  'messages.$.queries.$': {
    type: Object,
    blackbox: true,
  },
  // Shown below the answer (show_table, show_stats, show_karkun).
  'messages.$.views': {
    type: Array,
    optional: true,
  },
  'messages.$.views.$': {
    type: Object,
    blackbox: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
