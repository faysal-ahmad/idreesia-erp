import SimpleSchema from 'simpl-schema';

import { identifiable } from '../common';

// One record per AI request (a chat turn, a draft): who, which feature and
// model, tokens, cost and the queries run. No prompt or result text. Kept for
// 180 days (TTL index on createdAt, migration 22); the monthly budgets are
// summed from it.
export default new SimpleSchema({
  userId: {
    type: String,
  },
  feature: {
    type: String,
  },
  model: {
    type: String,
  },
  inputTokens: {
    type: SimpleSchema.Integer,
  },
  outputTokens: {
    type: SimpleSchema.Integer,
  },
  reasoningTokens: {
    type: SimpleSchema.Integer,
  },
  costUsd: {
    type: Number,
  },
  latencyMs: {
    type: SimpleSchema.Integer,
  },
  conversationId: {
    type: String,
    optional: true,
  },
  succeeded: {
    type: Boolean,
  },
  error: {
    type: String,
    optional: true,
  },
  // { collection, pipeline (JSON text), rowCount, ms, error }
  queries: {
    type: Array,
  },
  'queries.$': {
    type: Object,
    blackbox: true,
  },
  createdAt: {
    type: Date,
  },
}).extend(identifiable);
