import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

// The Security AI assistant's own records.

// A thread with the assistant. Each belongs to one user. Kept for 90 days after its last
// message (TTL index on updatedAt, migration 40).
export const SecurityAiChat = new SimpleSchema({
  userId: { type: String },
  title: { type: String },
  messages: { type: Array },
  'messages.$': { type: Object },
  'messages.$.role': { type: String, allowedValues: ['user', 'assistant'] },
  'messages.$.content': { type: String },
  'messages.$.createdAt': { type: Date },
  // The queries behind an answer (collection, pipeline, row count or error), without
  // their rows.
  'messages.$.queries': { type: Array, optional: true },
  'messages.$.queries.$': { type: Object, blackbox: true },
  // Shown below the answer (show_table, show_stats, show_incidents).
  'messages.$.views': { type: Array, optional: true },
  'messages.$.views.$': { type: Object, blackbox: true },
})
  .extend(identifiable)
  .extend(timestamps);

// The rows one AI query returned, after the access policy, so that a table below the
// answer can show them. Only the user who ran it can read them. Kept for 24 hours (TTL
// index on createdAt, migration 40); after that the query is run again.
export const SecurityAiQueryResult = new SimpleSchema({
  userId: { type: String },
  collection: { type: String },
  pipeline: { type: String },
  // Relaxed Extended JSON text, as results can have field names that documents can't.
  rows: { type: String },
  rowCount: { type: SimpleSchema.Integer },
  truncated: { type: Boolean },
  createdAt: { type: Date },
}).extend(identifiable);
