import gql from 'graphql-tag';

// The Security AI assistant. The questions themselves go through
// POST /api/security-ai/chat, which streams the answer. The AI settings and spend
// are served with HR - Employees' (graphql-api/hr-employees/ai), for all modules.
export default gql`
# Whether this server can run the assistant.
type SecurityAiStatusType {
  # The server has the DO model access key.
  configured: Boolean
  # The server also has the read-only database connection for data queries.
  queriesConfigured: Boolean
}

type SecurityAiViewFieldType {
  field: String
  label: String
}

# Shown below an answer: a query result, or incident cards.
type SecurityAiViewType {
  # table, stats or incidents
  type: String
  resultId: String
  # incidents: the ones to show.
  incidentIds: [String!]
  title: String
  columns: [SecurityAiViewFieldType!]
  stats: [SecurityAiViewFieldType!]
}

type SecurityAiMessageType {
  role: String
  content: String
  createdAt: String
  views: [SecurityAiViewType!]
}

# The rows one query returned, after the access policy.
type SecurityAiQueryResultType {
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

# One thread with the assistant.
type SecurityAiChatType {
  _id: String
  title: String
  createdAt: String
  updatedAt: String
  messages: [SecurityAiMessageType!]
}

extend type Query {
  securityAiStatus: SecurityAiStatusType
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])

  # The caller's own chats, newest first, without messages.
  securityAiChats: [SecurityAiChatType!]
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])

  # One of the caller's own chats.
  securityAiChatById(_id: String!): SecurityAiChatType
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])

  # One of the caller's query results; null once it has expired.
  securityAiQueryResult(_id: String!): SecurityAiQueryResultType
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])
}

extend type Mutation {
  # The text in the target language (ur or en), from the other one. Nothing is saved.
  translateSecurityText(text: String!, targetLanguage: String!): String
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])

  deleteSecurityAiChat(_id: String!): Boolean
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])

  # Runs the query behind an expired result again (no AI), keeping its id.
  rerunSecurityAiQueryResult(_id: String!): SecurityAiQueryResultType
    @checkPermissions(permissions: [SECURITY_USE_AI_ASSISTANT])
}
`;
