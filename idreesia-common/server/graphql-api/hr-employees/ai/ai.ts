import gql from 'graphql-tag';

export default gql`
type HrAiModelType {
  id: String
  name: String
  inputPricePerMillion: Float
  outputPricePerMillion: Float
}

input HrAiModelInput {
  id: String!
  name: String!
  inputPricePerMillion: Float!
  outputPricePerMillion: Float!
}

# One HR module's own AI settings (HR - Employees or HR - Karkuns).
type HrAiModuleSettingsType {
  assistantModel: String
  draftingModel: String
  sopRulesModel: String
  maxToolCallsPerTurn: Int
  queryTimeoutMs: Int
  queryRowLimit: Int
  maxConcurrentQueries: Int
  assistantMaxTokens: Int
  draftingMaxTokens: Int
  sopRulesMaxTokens: Int
}

# The AI settings of a module that only has the assistant (Correspondence, Security).
type AiAssistantModuleSettingsType {
  assistantModel: String
  maxToolCallsPerTurn: Int
  queryTimeoutMs: Int
  queryRowLimit: Int
  maxConcurrentQueries: Int
  assistantMaxTokens: Int
}

# The models and budgets the modules share, and each module's own settings.
type HrAiSettingsType {
  models: [HrAiModelType]
  monthlyBudgetUsd: Float
  userMonthlyBudgetUsd: Float
  budgetWarningPercent: Int
  employees: HrAiModuleSettingsType
  karkuns: HrAiModuleSettingsType
  correspondence: AiAssistantModuleSettingsType
  security: AiAssistantModuleSettingsType
  updatedAt: String
  updatedBy: String
}

input HrAiModuleSettingsInput {
  assistantModel: String!
  draftingModel: String!
  sopRulesModel: String!
  maxToolCallsPerTurn: Int!
  queryTimeoutMs: Int!
  queryRowLimit: Int!
  maxConcurrentQueries: Int!
  assistantMaxTokens: Int!
  draftingMaxTokens: Int!
  sopRulesMaxTokens: Int!
}

input AiAssistantModuleSettingsInput {
  assistantModel: String!
  maxToolCallsPerTurn: Int!
  queryTimeoutMs: Int!
  queryRowLimit: Int!
  maxConcurrentQueries: Int!
  assistantMaxTokens: Int!
}

input HrAiSettingsInput {
  models: [HrAiModelInput!]!
  monthlyBudgetUsd: Float!
  userMonthlyBudgetUsd: Float!
  budgetWarningPercent: Int!
  employees: HrAiModuleSettingsInput!
  karkuns: HrAiModuleSettingsInput!
  correspondence: AiAssistantModuleSettingsInput!
  security: AiAssistantModuleSettingsInput!
}

# Whether this server can run the AI features.
type HrAiStatusType {
  # The server has the DO model access key.
  configured: Boolean
  # The server also has the read-only database connection for data queries.
  queriesConfigured: Boolean
}

type HrAiDocumentReviewType {
  # Suggestions, in Markdown.
  review: String
  warning: String
}

type HrAiUsageRowType {
  key: String
  requests: Int
  inputTokens: Int
  outputTokens: Int
  costUsd: Float
}

type HrAiUsageSummaryType {
  month: String
  totalCostUsd: Float
  totalRequests: Int
  byUser: [HrAiUsageRowType]
  byFeature: [HrAiUsageRowType]
}

type HrAiQueryLogType {
  collection: String
  pipeline: String
  rowCount: Int
  ms: Int
  error: String
  # The stored rows, while they are kept (24 hours).
  resultId: String
}

type HrAiViewFieldType {
  field: String
  label: String
}

# Shown below an answer: a query result, or employee cards.
type HrAiViewType {
  # table, stats or employee
  type: String
  resultId: String
  # employee: the people to show.
  personIds: [String]
  title: String
  columns: [HrAiViewFieldType]
  stats: [HrAiViewFieldType]
}

type HrAiMessageType {
  role: String
  content: String
  createdAt: String
  queries: [HrAiQueryLogType]
  views: [HrAiViewType]
}

# The rows one query returned, after the access policy.
type HrAiQueryResultType {
  _id: String
  collection: String
  # The rows, as relaxed Extended JSON text.
  rows: String
  rowCount: Int
  # Not every row was kept: they were too large to store.
  truncated: Boolean
  createdAt: String
  expiresAt: String
}

type HrAiConversationType {
  _id: String
  title: String
  createdAt: String
  updatedAt: String
  messages: [HrAiMessageType]
}

extend type Query {
  hrAiSettings: HrAiSettingsType
    @checkPermissions(permissions: [ADMIN_VIEW_AI_SETTINGS, ADMIN_MANAGE_AI_SETTINGS])

  # Spend in one calendar month (YYYY-MM).
  hrAiUsageSummary(month: String!): HrAiUsageSummaryType
    @checkPermissions(permissions: [ADMIN_VIEW_AI_SETTINGS, ADMIN_MANAGE_AI_SETTINGS])

  hrAiStatus: HrAiStatusType
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])

  # The caller's own conversations, newest first, without messages.
  hrAiConversations: [HrAiConversationType]
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])

  # One of the caller's own conversations.
  hrAiConversationById(_id: String!): HrAiConversationType
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])

  # One of the caller's query results; null once it has expired.
  hrAiQueryResult(_id: String!): HrAiQueryResultType
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])
}

extend type Mutation {
  updateHrAiSettings(values: HrAiSettingsInput!): HrAiSettingsType
    @checkPermissions(permissions: [ADMIN_MANAGE_AI_SETTINGS])

  deleteHrAiConversation(_id: String!): Boolean
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])

  # Runs the query behind an expired result again (no AI), keeping its id.
  rerunHrAiQueryResult(_id: String!): HrAiQueryResultType
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])

  # Suggests improvements to a document's text. Saves nothing.
  # language: en (the default) or ur.
  reviewHrDocumentContent(documentId: String!, content: String!, language: String): HrAiDocumentReviewType
    @checkPermissions(permissions: [HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])

  # The text in the target language (ur or en), from the other one, for the Transcribe tool.
  # Nothing is saved.
  translateHrText(text: String!, targetLanguage: String!): String
    @checkPermissions(permissions: [HR_USE_AI_ASSISTANT])
}
`;
