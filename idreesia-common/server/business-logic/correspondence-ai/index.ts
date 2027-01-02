// The Correspondence AI assistant: copied from HR - Karkuns AI (hr-karkuns-ai) and
// adapted, never shared. Only the generic AI client, the AI models and budgets, and the
// usage log are shared.
export { ensureCorrespondenceAiIndexes } from './ai-indexes';
export {
  runAssistantTurn as runCorrespondenceAssistantTurn,
  type AssistantCallbacks,
  type AssistantToolEvent,
  type AssistantTurnResult,
  type AssistantUser,
} from './assistant';
export { deleteOwnChat, listOwnChats, requireOwnChat } from './chats';
export { aiErrorCode } from './errors';
export { getAiStatus as getCorrespondenceAiStatus } from './status';
export { getOwnQueryResult, queryResultExpiresAt, rerunQueryResult } from './query-results';
export { translateCorrespondenceText } from './translate-text';
