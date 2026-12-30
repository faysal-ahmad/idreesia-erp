// Documents of the Correspondence AI assistant's collections. The usage log
// (ai-usage-logs) is shared with the HR modules.

export interface CorrespondenceAiQueryLogEntry {
  collection: string;
  /** The pipeline as the model wrote it, as JSON text. */
  pipeline: string;
  rowCount?: number;
  ms?: number;
  error?: string;
  /** The stored rows (correspondence-ai-query-results), while they are kept. */
  resultId?: string;
}

export interface CorrespondenceAiViewField {
  /** A field of the result rows; dotted for a nested one (e.g. "_id.state"). */
  field: string;
  label: string;
}

/**
 * Shown below an answer: a query result as a table or a few headline numbers, or
 * conversation cards, which the browser loads itself.
 */
export interface CorrespondenceAiView {
  type: 'table' | 'stats' | 'conversations';
  /** table, stats: the stored result. */
  resultId?: string;
  /** conversations: the ones to show. */
  conversationIds?: string[];
  title?: string;
  /** table: the columns to show, in order. */
  columns?: CorrespondenceAiViewField[];
  /** stats: values from the first row. */
  stats?: CorrespondenceAiViewField[];
}

export interface CorrespondenceAiMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
  queries?: CorrespondenceAiQueryLogEntry[];
  views?: CorrespondenceAiView[];
}

/** One thread with the assistant. Not a conversation with a person. */
export interface CorrespondenceAiChatDocument {
  _id: string;
  userId: string;
  title: string;
  messages: CorrespondenceAiMessage[];
  createdAt: Date;
  updatedAt: Date;
}

/** The rows one query returned (already through the access policy), kept for 24 hours. */
export interface CorrespondenceAiQueryResultDocument {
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
