import gql from 'graphql-tag';

// The Correspondence AI assistant. The questions themselves go through
// POST /api/correspondence-ai/chat, which streams the answer. The AI settings and spend
// are served with HR - Employees' (graphql-api/hr-employees/ai), for all modules.
export default gql`
# Whether this server can run the assistant.
type CorrespondenceAiStatusType {
  # The server has the DO model access key.
  configured: Boolean
  # The server also has the read-only database connection for data queries.
  queriesConfigured: Boolean
}

type CorrespondenceAiViewFieldType {
  field: String
  label: String
}

# Shown below an answer: a query result, or conversation cards.
type CorrespondenceAiViewType {
  # table, stats or conversations
  type: String
  resultId: String
  # conversations: the ones to show.
  conversationIds: [String!]
  title: String
  columns: [CorrespondenceAiViewFieldType!]
  stats: [CorrespondenceAiViewFieldType!]
}

type CorrespondenceAiMessageType {
  role: String
  content: String
  createdAt: String
  views: [CorrespondenceAiViewType!]
}

# The rows one query returned, after the access policy.
type CorrespondenceAiQueryResultType {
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

# One thread with the assistant. Not a conversation with a person.
type CorrespondenceAiChatType {
  _id: String
  title: String
  createdAt: String
  updatedAt: String
  messages: [CorrespondenceAiMessageType!]
}

extend type Query {
  correspondenceAiStatus: CorrespondenceAiStatusType
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])

  # The caller's own chats, newest first, without messages.
  correspondenceAiChats: [CorrespondenceAiChatType!]
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])

  # One of the caller's own chats.
  correspondenceAiChatById(_id: String!): CorrespondenceAiChatType
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])

  # One of the caller's query results; null once it has expired.
  correspondenceAiQueryResult(_id: String!): CorrespondenceAiQueryResultType
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])
}

extend type Mutation {
  # The text in the target language (ur or en), from the other one. Nothing is saved. For the
  # Transcribe tool, which is on every page, so any permission of the module will do.
  translateCorrespondenceText(text: String!, targetLanguage: String!): String
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP, CORRESPONDENCE_USE_AI_ASSISTANT, CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA, CORRESPONDENCE_VIEW_PERMISSIONS, CORRESPONDENCE_MANAGE_PERMISSIONS])

  deleteCorrespondenceAiChat(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])

  # Runs the query behind an expired result again (no AI), keeping its id.
  rerunCorrespondenceAiQueryResult(_id: String!): CorrespondenceAiQueryResultType
    @checkPermissions(permissions: [CORRESPONDENCE_USE_AI_ASSISTANT])
}
`;
