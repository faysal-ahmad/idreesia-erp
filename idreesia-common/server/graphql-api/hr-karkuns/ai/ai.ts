import gql from 'graphql-tag';

// HR - Karkuns AI. Kept apart from HR - Employees AI (graphql-api/hr-employees/ai);
// the AI settings and spend are served there, for both modules.
export default gql`
# Whether this server can run the karkun AI features.
type HrKarkunAiStatusType {
  # The server has the DO model access key.
  configured: Boolean
  # The server also has the read-only database connection for data queries.
  queriesConfigured: Boolean
}

type HrKarkunAiDocumentReviewType {
  # Suggestions, in Markdown.
  review: String
  warning: String
}

type HrKarkunAiQueryLogType {
  collection: String
  pipeline: String
  rowCount: Int
  ms: Int
  error: String
  # The stored rows, while they are kept (24 hours).
  resultId: String
}

type HrKarkunAiViewFieldType {
  field: String
  label: String
}

# Shown below an answer: a query result, or karkun cards.
type HrKarkunAiViewType {
  # table, stats or karkun
  type: String
  resultId: String
  # karkun: the people to show.
  personIds: [String]
  title: String
  columns: [HrKarkunAiViewFieldType]
  stats: [HrKarkunAiViewFieldType]
}

type HrKarkunAiMessageType {
  role: String
  content: String
  createdAt: String
  queries: [HrKarkunAiQueryLogType]
  views: [HrKarkunAiViewType]
}

# The rows one query returned, after the access policy.
type HrKarkunAiQueryResultType {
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

type HrKarkunAiConversationType {
  _id: String
  title: String
  createdAt: String
  updatedAt: String
  messages: [HrKarkunAiMessageType]
}

extend type Query {
  hrKarkunAiStatus: HrKarkunAiStatusType
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])

  # The caller's own karkun assistant conversations, newest first, without messages.
  hrKarkunAiConversations: [HrKarkunAiConversationType]
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])

  # One of the caller's own conversations.
  hrKarkunAiConversationById(_id: String!): HrKarkunAiConversationType
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])

  # One of the caller's query results; null once it has expired.
  hrKarkunAiQueryResult(_id: String!): HrKarkunAiQueryResultType
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])
}

extend type Mutation {
  deleteHrKarkunAiConversation(_id: String!): Boolean
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])

  # Runs the query behind an expired result again (no AI), keeping its id.
  rerunHrKarkunAiQueryResult(_id: String!): HrKarkunAiQueryResultType
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])

  # Suggests improvements to a karkun document's text. Saves nothing.
  # language: en (the default) or ur.
  reviewHrKarkunDocumentContent(documentId: String!, content: String!, language: String): HrKarkunAiDocumentReviewType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])

  # The text in the target language (ur or en), from the other one, for the Transcribe tool.
  # Nothing is saved.
  translateHrKarkunText(text: String!, targetLanguage: String!): String
    @checkPermissions(permissions: [HR_KARKUNS_USE_AI_ASSISTANT])
}
`;
