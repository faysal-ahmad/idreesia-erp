// HR - Employees AI assistant values, shared by the server and the UI.

/** The AI features, each with its own on/off switch and model in the AI settings. */
export const HrAiFeature = {
  ASSISTANT: 'assistant',
  DRAFTING: 'drafting',
  QUERIES: 'queries',
  SOP_RULES: 'sop-rules',
  TRANSLATION: 'translation',
} as const;
export type HrAiFeatureValue = (typeof HrAiFeature)[keyof typeof HrAiFeature];
export const HR_AI_FEATURES = Object.values(HrAiFeature);

export const HrAiFeatureNames: Record<HrAiFeatureValue, string> = {
  assistant: 'Assistant chat',
  drafting: 'Drafting (SOPs)',
  queries: 'Data queries',
  'sop-rules': 'SOP compliance rules',
  translation: 'Translation',
};

/** Events streamed by the chat endpoint (POST /api/hr-ai/chat), one JSON object per SSE message. */
export const HrAiChatEvent = {
  CONVERSATION: 'conversation',
  TEXT: 'text',
  TOOL: 'tool',
  VIEW: 'view',
  DONE: 'done',
  ERROR: 'error',
} as const;
export type HrAiChatEventValue = (typeof HrAiChatEvent)[keyof typeof HrAiChatEvent];

/**
 * Events streamed by the document drafting chat (POST /api/hr-ai/document-chat):
 * the reply as it is written, how much of the new document text has been
 * written so far, then the finished reply and document.
 */
export const HrAiDocumentChatEvent = {
  TEXT: 'text',
  DOCUMENT: 'document',
  DONE: 'done',
  ERROR: 'error',
} as const;

/** Earlier messages of a drafting chat sent with each new one. */
export const HR_AI_DOCUMENT_CHAT_HISTORY = 20;

/** How long stored AI data is kept (TTL indexes, migration 22). */
export const HR_AI_CONVERSATION_RETENTION_DAYS = 90;
export const HR_AI_USAGE_LOG_RETENTION_DAYS = 180;
/** Query result rows are kept this long; after that a query is run again instead. */
export const HR_AI_QUERY_RESULT_RETENTION_HOURS = 24;

/** What the assistant can show below its answer (show_table, show_stats, show_employee). */
export const HrAiViewType = {
  TABLE: 'table',
  STATS: 'stats',
  EMPLOYEE: 'employee',
} as const;

/** Most employee cards one show_employee call shows. */
export const HR_AI_MAX_EMPLOYEE_CARDS = 6;
export type HrAiViewTypeValue = (typeof HrAiViewType)[keyof typeof HrAiViewType];

/** Longest question accepted by the chat endpoint, in characters. */
export const HR_AI_MAX_MESSAGE_LENGTH = 4000;
