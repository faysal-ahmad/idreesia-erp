// Documents of the HR - Karkuns AI assistant's collections. Copied from the
// HR - Employees AI types (ai-types.ts), never shared. The usage log
// (ai-usage-logs) is shared with HR - Employees.

export interface KarkunAiQueryLogEntry {
  collection: string;
  /** The pipeline as the model wrote it, as JSON text. */
  pipeline: string;
  rowCount?: number;
  ms?: number;
  error?: string;
  /** The stored rows (hr-karkun-ai-query-results), while they are kept. */
  resultId?: string;
}

export interface KarkunAiViewField {
  /** A field of the result rows; dotted for a nested one (e.g. "_id.duty"). */
  field: string;
  label: string;
}

/**
 * Shown below an answer: a query result as a table or a few headline numbers,
 * or karkun cards (photo, name, teams), which the browser loads itself.
 */
export interface KarkunAiView {
  type: 'table' | 'stats' | 'karkun';
  /** table, stats: the stored result. */
  resultId?: string;
  /** karkun: the people to show (common-people ids). */
  personIds?: string[];
  title?: string;
  /** table: the columns to show, in order. */
  columns?: KarkunAiViewField[];
  /** stats: values from the first row. */
  stats?: KarkunAiViewField[];
}

export interface KarkunAiConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
  queries?: KarkunAiQueryLogEntry[];
  views?: KarkunAiView[];
}

export interface KarkunAiConversationDocument {
  _id: string;
  userId: string;
  title: string;
  messages: KarkunAiConversationMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/** The rows one query returned (already through the access policy), kept for 24 hours. */
export interface KarkunAiQueryResultDocument {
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
