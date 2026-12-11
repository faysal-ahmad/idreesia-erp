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

type HrAiSettingsType {
  models: [HrAiModelType]
  assistantModel: String
  draftingModel: String
  sopRulesModel: String
  monthlyBudgetUsd: Float
  userMonthlyBudgetUsd: Float
  budgetWarningPercent: Int
  maxToolCallsPerTurn: Int
  queryTimeoutMs: Int
  queryRowLimit: Int
  maxConcurrentQueries: Int
  updatedAt: String
  updatedBy: String
}

input HrAiSettingsInput {
  models: [HrAiModelInput!]!
  assistantModel: String!
  draftingModel: String!
  sopRulesModel: String!
  monthlyBudgetUsd: Float!
  userMonthlyBudgetUsd: Float!
  budgetWarningPercent: Int!
  maxToolCallsPerTurn: Int!
  queryTimeoutMs: Int!
  queryRowLimit: Int!
  maxConcurrentQueries: Int!
}

# Whether this server can run the AI features.
type HrAiStatusType {
  # The server has the DO model access key.
  configured: Boolean
  # The server also has the read-only database connection for data queries.
  queriesConfigured: Boolean
}

# A document's text written or revised by AI, for the user to check in the editor.
type HrAiDocumentDraftType {
  content: String
  changeSummary: String
  # Set when the AI budget is nearly used up.
  warning: String
}

type HrAiDocumentReviewType {
  # Suggestions, in Markdown.
  review: String
  warning: String
}

# The fields of a new NCR, filled in by AI from a free-text account.
type HrAiNcrDraftType {
  title: String
  source: String
  severity: String
  description: String
  jobId: String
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

  # Writes a document's Markdown text, or revises baseContent following the notes. Saves nothing.
  draftHrDocumentContent(documentId: String!, notes: String, baseContent: String): HrAiDocumentDraftType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Suggests improvements to a document's text. Saves nothing.
  reviewHrDocumentContent(documentId: String!, content: String!): HrAiDocumentReviewType
    @checkPermissions(permissions: [HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  # Fills in a new NCR's fields from an account of what happened. Saves nothing.
  draftHrNcr(text: String!): HrAiNcrDraftType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}
`;
