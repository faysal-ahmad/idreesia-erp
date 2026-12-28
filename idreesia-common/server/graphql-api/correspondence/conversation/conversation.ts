import gql from 'graphql-tag';

export default gql`
# The latest answers to a questionnaire in a conversation, as text.
type CorrespondenceQuestionnaireAnswerType {
  questionnaireId: String!
  text: String!
}

# A container for threads, one for each issue category.
type CorrespondenceConversationType {
  _id: String!
  conversationNumber: String!
  # active | closed. Closed with its last active thread.
  status: String!
  customerId: String!
  customer: CorrespondenceCustomerType
  threads: [CorrespondenceThreadType!]!
  questionnaireAnswers: [CorrespondenceQuestionnaireAnswerType!]!
  startedAt: String!
  lastActivityAt: String!
  closedAt: String
}

type PagedCorrespondenceConversationType {
  totalResults: Int
  data: [CorrespondenceConversationType!]
}

input CorrespondenceConversationFilter {
  # Conversation number, customer name, phone number or CNIC, or message text.
  searchText: String
  # Of an active thread in the inbox.
  issueCategoryId: String
  activeFrom: String
  activeTo: String
  pageIndex: String
  pageSize: String
}

input CorrespondenceAllConversationsFilter {
  # Conversation number, customer name, phone number or CNIC, or message text.
  searchText: String
  # active | closed
  status: String
  # The inbox a thread is in, or was in when it was closed.
  inboxId: String
  issueCategoryId: String
  startedFrom: String
  startedTo: String
  closedFrom: String
  closedTo: String
  pageIndex: String
  pageSize: String
}

input CorrespondenceNewThreadInput {
  issueCategoryId: String!
  # The inbox it is sent to.
  inboxId: String!
  message: CorrespondenceMessageInput!
}

input CorrespondenceQuestionnaireAnswerInput {
  questionnaireId: String!
  text: String!
}

extend type Query {
  # The conversations with an active thread in the inbox.
  pagedCorrespondenceConversations(inboxId: String!, filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The conversations of every inbox, active and closed.
  pagedAllCorrespondenceConversations(filter: CorrespondenceAllConversationsFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceConversationById(_id: String!): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  startCorrespondenceConversation(
    customerId: String!
    threads: [CorrespondenceNewThreadInput!]!
    questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Adds issue categories to an active conversation.
  addCorrespondenceThreads(
    conversationId: String!
    threads: [CorrespondenceNewThreadInput!]!
    questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
