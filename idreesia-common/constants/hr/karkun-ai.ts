// HR - Karkuns AI values, shared by the server and the UI. Kept apart from the
// HR - Employees AI values (constants/hr/ai.ts); the AI settings (models,
// prices, budgets) are shared.

/** The karkun AI features, as logged in the AI usage log. */
export const HrKarkunAiFeature = {
  ASSISTANT: 'karkun-assistant',
  DRAFTING: 'karkun-drafting',
  QUERIES: 'karkun-queries',
  SOP_RULES: 'karkun-sop-rules',
  TRANSLATION: 'karkun-translation',
} as const;
export type HrKarkunAiFeatureValue = (typeof HrKarkunAiFeature)[keyof typeof HrKarkunAiFeature];
export const HR_KARKUN_AI_FEATURES = Object.values(HrKarkunAiFeature);

export const HrKarkunAiFeatureNames: Record<HrKarkunAiFeatureValue, string> = {
  'karkun-assistant': 'Karkuns: assistant chat',
  'karkun-drafting': 'Karkuns: drafting (documents)',
  'karkun-queries': 'Karkuns: data queries',
  'karkun-sop-rules': 'Karkuns: SOP compliance rules',
  'karkun-translation': 'Karkuns: translation',
};

/** Events streamed by the chat endpoint (POST /api/hr-karkun-ai/chat), one JSON object per SSE message. */
export const HrKarkunAiChatEvent = {
  CONVERSATION: 'conversation',
  TEXT: 'text',
  TOOL: 'tool',
  VIEW: 'view',
  DONE: 'done',
  ERROR: 'error',
} as const;
export type HrKarkunAiChatEventValue =
  (typeof HrKarkunAiChatEvent)[keyof typeof HrKarkunAiChatEvent];

/**
 * Events streamed by the document drafting chat (POST /api/hr-karkun-ai/document-chat)
 * and translation (POST /api/hr-karkun-ai/document-translate): the reply as it
 * is written, how much of the new document text has been written so far, then
 * the finished reply and document.
 */
export const HrKarkunAiDocumentChatEvent = {
  TEXT: 'text',
  DOCUMENT: 'document',
  DONE: 'done',
  ERROR: 'error',
} as const;

/** Earlier messages of a drafting chat sent with each new one. */
export const HR_KARKUN_AI_DOCUMENT_CHAT_HISTORY = 20;

/** How long stored karkun AI data is kept (TTL indexes, migration 23). */
export const HR_KARKUN_AI_CONVERSATION_RETENTION_DAYS = 90;
/** Query result rows are kept this long; after that a query is run again instead. */
export const HR_KARKUN_AI_QUERY_RESULT_RETENTION_HOURS = 24;

/** What the assistant can show below its answer (show_table, show_stats, show_karkun). */
export const HrKarkunAiViewType = {
  TABLE: 'table',
  STATS: 'stats',
  KARKUN: 'karkun',
} as const;
export type HrKarkunAiViewTypeValue = (typeof HrKarkunAiViewType)[keyof typeof HrKarkunAiViewType];

/** Most karkun cards one show_karkun call shows. */
export const HR_KARKUN_AI_MAX_KARKUN_CARDS = 6;

/** Longest question accepted by the chat endpoint, in characters. */
export const HR_KARKUN_AI_MAX_MESSAGE_LENGTH = 4000;
