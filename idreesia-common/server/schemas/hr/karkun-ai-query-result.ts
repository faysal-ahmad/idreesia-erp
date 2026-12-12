import SimpleSchema from 'simpl-schema';

import { identifiable } from '../common';

// The rows one HR - Karkuns AI query returned, after the access policy, so a table below
// an answer can show them. Only the user who ran the query can read them.
// Kept for 24 hours (TTL index on createdAt, migration 23); after that the
// query is run again.
export default new SimpleSchema({
  userId: {
    type: String,
  },
  collection: {
    type: String,
  },
  pipeline: {
    type: String,
  },
  // Relaxed Extended JSON text: aggregation output can have field names
  // Mongo documents can't.
  rows: {
    type: String,
  },
  rowCount: {
    type: SimpleSchema.Integer,
  },
  truncated: {
    type: Boolean,
  },
  createdAt: {
    type: Date,
  },
}).extend(identifiable);
