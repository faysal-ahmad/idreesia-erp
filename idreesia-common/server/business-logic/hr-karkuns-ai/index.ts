// HR - Karkuns AI: copied from HR - Employees AI (hr-employees-ai) and adapted,
// never shared. Only the generic AI client, the AI settings and the usage log
// are shared.
export {
  canReadCollection,
  describeAiAccess,
  readableCollections,
  resolveAiAccess,
  securePipeline,
  stripHiddenFields,
  type AiAccess,
  type AiUser,
} from './access-policy';
export { ensureKarkunAiIndexes } from './ai-indexes';
export {
  runAssistantTurn as runKarkunAssistantTurn,
  type AssistantCallbacks,
  type AssistantToolEvent,
  type AssistantTurnResult,
  type AssistantUser,
} from './assistant';
export { deleteOwnConversation, listOwnConversations, requireOwnConversation } from './conversations';
export { aiError, aiErrorCode } from './errors';
export { runAiQuery } from './run-query';
export { getAiStatus as getKarkunAiStatus } from './status';
export { assertWithinBudget, logAiUsage } from './usage';
export {
  reviewDocumentContent as reviewKarkunDocumentContent,
  stripTitleHeading,
  type DocumentReview,
  type DraftingUser,
} from './drafting';
export {
  documentLanguage,
  runDocumentChatTurn as runKarkunDocumentChatTurn,
  runDocumentTranslation as runKarkunDocumentTranslation,
  type DocumentChatCallbacks,
  type DocumentChatInput,
  type DocumentChatMessage,
  type DocumentChatResult,
  type DocumentTranslationInput,
  type DocumentTranslationResult,
} from './document-chat';
export { getSop, searchSops } from './sop-tools';
export {
  getOwnQueryResult,
  queryResultExpiresAt,
  rerunQueryResult,
  storeQueryResult,
} from './query-results';
export { parseView } from './views';
export {
  approveSopRule,
  checkSopRules,
  countOpenSopFindings,
  createSopRules,
  deleteSopRule,
  dismissSopFinding,
  ensureSopRuleIndexes as ensureKarkunSopRuleIndexes,
  getSopRule,
  listSopRules,
  markSopRuleReviewed,
  raiseNcrFromSopFinding,
  reopenSopFinding,
  restoreSopRule,
  retireSopRule,
  runNightlySopRuleCheck as runNightlyKarkunSopRuleCheck,
  searchSopFindings,
  testSopRule,
  updateSopRule,
  type SopFindingFilter,
  type SopRuleValues,
} from './sop-rules';
export { extractSopRules, type SopRuleExtraction, type SopRuleProposal } from './sop-rule-extraction';
export { translateHrKarkunText } from './translate-text';
