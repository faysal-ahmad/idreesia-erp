// Documents of the HR AI assistant's collections. Not hr- prefixed: they
// hold the assistant's own records, which the assistant itself can't query.

export interface AiQueryLogEntry {
  collection: string;
  /** The pipeline as the model wrote it, as JSON text. */
  pipeline: string;
  rowCount?: number;
  ms?: number;
  error?: string;
  /** The stored rows (ai-query-results), while they are kept. */
  resultId?: string;
}

export interface AiViewField {
  /** A field of the result rows; dotted for a nested one (e.g. "_id.job"). */
  field: string;
  label: string;
}

/**
 * Shown below an answer: a query result as a table or a few headline numbers,
 * or employee cards (photo, name, job), which the browser loads itself.
 */
export interface AiView {
  type: 'table' | 'stats' | 'employee';
  /** table, stats: the stored result. */
  resultId?: string;
  /** employee: the people to show (common-people ids). */
  personIds?: string[];
  title?: string;
  /** table: the columns to show, in order. */
  columns?: AiViewField[];
  /** stats: values from the first row. */
  stats?: AiViewField[];
}

export interface AiConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
  queries?: AiQueryLogEntry[];
  views?: AiView[];
}

export interface AiConversationDocument {
  _id: string;
  userId: string;
  title: string;
  messages: AiConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AiUsageLogDocument {
  _id: string;
  userId: string;
  feature: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
  costUsd: number;
  latencyMs: number;
  conversationId?: string;
  succeeded: boolean;
  error?: string;
  queries: AiQueryLogEntry[];
  createdAt: Date;
}

/** The rows one query returned (already through the access policy), kept for 24 hours. */
export interface AiQueryResultDocument {
  _id: string;
  userId: string;
  collection: string;
  /** The pipeline as written, as JSON text. */
  pipeline: string;
  /** The rows as relaxed Extended JSON text. */
  rows: string;
  rowCount: number;
  /** Not every row was kept: the rows were too large to store. */
  truncated: boolean;
  createdAt: Date;
}
