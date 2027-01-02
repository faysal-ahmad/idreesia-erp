// Security AI assistant values, shared by the server and the UI. Kept apart
// from the other modules' (constants/hr/ai.ts, karkun-ai.ts and correspondence/ai.ts).
// The AI models, prices and budgets are shared with them.

/** What the assistant's requests are logged as in the AI usage log. */
export const SecurityAiFeature = {
  ASSISTANT: 'security-assistant',
  QUERIES: 'security-queries',
  TRANSLATION: 'security-translation',
} as const;
export type SecurityAiFeatureValue =
  (typeof SecurityAiFeature)[keyof typeof SecurityAiFeature];

export const SecurityAiFeatureNames: Record<SecurityAiFeatureValue, string> = {
  'security-assistant': 'Security: assistant chat',
  'security-queries': 'Security: data queries',
  'security-translation': 'Security: translation',
};

/** Events streamed by POST /api/security-ai/chat, one JSON object per SSE message. */
export const SecurityAiChatEvent = {
  CHAT: 'chat',
  TEXT: 'text',
  TOOL: 'tool',
  VIEW: 'view',
  DONE: 'done',
  ERROR: 'error',
} as const;

/** How long stored AI data is kept (TTL indexes, migration 40). */
export const SECURITY_AI_CHAT_RETENTION_DAYS = 90;
/** Query result rows are kept this long; after that a query is run again instead. */
export const SECURITY_AI_QUERY_RESULT_RETENTION_HOURS = 24;

/** What the assistant can show below its answer (show_table, show_stats, show_incidents). */
export const SecurityAiViewType = {
  TABLE: 'table',
  STATS: 'stats',
  INCIDENTS: 'incidents',
} as const;

/** Most incident cards one show_incidents call shows. */
export const SECURITY_AI_MAX_INCIDENT_CARDS = 6;

/** Longest question accepted by the chat endpoint, in characters. */
export const SECURITY_AI_MAX_MESSAGE_LENGTH = 4000;
