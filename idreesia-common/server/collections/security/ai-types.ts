// Documents of the Security AI assistant's collections. The usage log
// (ai-usage-logs) is shared with the HR modules.

export interface SecurityAiQueryLogEntry {
  collection: string;
  /** The pipeline as the model wrote it, as JSON text. */
  pipeline: string;
  rowCount?: number;
  ms?: number;
  error?: string;
  /** The stored rows (security-ai-query-results), while they are kept. */
  resultId?: string;
}

export interface SecurityAiViewField {
  /** A field of the result rows; dotted for a nested one (e.g. "_id.state"). */
  field: string;
  label: string;
}

/**
 * Shown below an answer: a query result as a table or a few headline numbers, or
 * incident cards, which the browser loads itself.
 */
export interface SecurityAiView {
  type: 'table' | 'stats' | 'incidents';
  /** table, stats: the stored result. */
  resultId?: string;
  /** incidents: the ones to show. */
  incidentIds?: string[];
  title?: string;
  /** table: the columns to show, in order. */
  columns?: SecurityAiViewField[];
  /** stats: values from the first row. */
  stats?: SecurityAiViewField[];
}

export interface SecurityAiMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
  queries?: SecurityAiQueryLogEntry[];
  views?: SecurityAiView[];
}

/** One thread with the assistant. */
export interface SecurityAiChatDocument {
  _id: string;
  userId: string;
  title: string;
  messages: SecurityAiMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/** The rows one query returned (already through the access policy), kept for 24 hours. */
export interface SecurityAiQueryResultDocument {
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
