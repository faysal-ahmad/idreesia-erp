// Correspondence AI assistant values, shared by the server and the UI. Kept apart
// from the HR ones (constants/hr/ai.ts and karkun-ai.ts). The AI models, prices and
// budgets are shared with them.
//
// The assistant's own threads are "chats": a conversation in this module is one with
// a person.

/** What the assistant's requests are logged as in the AI usage log. */
export const CorrespondenceAiFeature = {
  ASSISTANT: 'correspondence-assistant',
  QUERIES: 'correspondence-queries',
  TRANSLATION: 'correspondence-translation',
} as const;
export type CorrespondenceAiFeatureValue =
  (typeof CorrespondenceAiFeature)[keyof typeof CorrespondenceAiFeature];

export const CorrespondenceAiFeatureNames: Record<CorrespondenceAiFeatureValue, string> = {
  'correspondence-assistant': 'Correspondence: assistant chat',
  'correspondence-queries': 'Correspondence: data queries',
  'correspondence-translation': 'Correspondence: translation',
};

/** What the Transcribe tool translates between. */
export const TranslationLanguageNames = { ur: 'Urdu', en: 'English' } as const;
export type TranslationLanguage = keyof typeof TranslationLanguageNames;

/** Longest text translated at once, in characters. */
export const CORRESPONDENCE_AI_MAX_TRANSLATION_LENGTH = 10_000;

/** Events streamed by POST /api/correspondence-ai/chat, one JSON object per SSE message. */
export const CorrespondenceAiChatEvent = {
  CHAT: 'chat',
  TEXT: 'text',
  TOOL: 'tool',
  VIEW: 'view',
  DONE: 'done',
  ERROR: 'error',
} as const;

/** How long stored AI data is kept (TTL indexes, migration 39). */
export const CORRESPONDENCE_AI_CHAT_RETENTION_DAYS = 90;
/** Query result rows are kept this long; after that a query is run again instead. */
export const CORRESPONDENCE_AI_QUERY_RESULT_RETENTION_HOURS = 24;

/** What the assistant can show below its answer (show_table, show_stats, show_conversations). */
export const CorrespondenceAiViewType = {
  TABLE: 'table',
  STATS: 'stats',
  CONVERSATIONS: 'conversations',
} as const;

/** Most conversation cards one show_conversations call shows. */
export const CORRESPONDENCE_AI_MAX_CONVERSATION_CARDS = 6;

/** Longest question accepted by the chat endpoint, in characters. */
export const CORRESPONDENCE_AI_MAX_MESSAGE_LENGTH = 4000;
