import gql from 'graphql-tag';

export default gql`
type CorrespondenceQuestionnaireNameType {
  _id: String!
  name: String!
}

# Questionnaires to get answered by the person.
type CorrespondenceInformationRequestType {
  _id: String!
  questionnaires: [CorrespondenceQuestionnaireNameType!]!
  note: String
}

type CorrespondenceFollowUpAfterType {
  count: Int!
  # day | week | month
  unit: String!
}

# Everything between us and one person about one issue category. There is only
# one for both.
type CorrespondenceConversationType {
  _id: String!
  conversationNumber: String!
  customerId: String!
  customer: CorrespondenceCustomerType
  issueCategoryId: String!
  issueCategory: CorrespondenceIssueCategoryType
  # pending-response | information-requested | response-available |
  # pending-followup | closed
  state: String!
  # When it got its state.
  stateSince: String!
  startedAt: String!
  lastActivityAt: String!
  closedAt: String
  # The person called again since it got its state.
  callerFollowedUpAt: String
  # Only while information is requested.
  informationRequest: CorrespondenceInformationRequestType
  # Whether to follow up, and how long after the response is delivered.
  followUpAfter: CorrespondenceFollowUpAfterType
  # Only while a followup is pending.
  followUpDate: String
  # Goes up with every timeline entry. Pass it back with an action, which fails
  # if the conversation has changed since.
  version: Int!
}

type PagedCorrespondenceConversationType {
  totalResults: Int
  data: [CorrespondenceConversationType!]
}

type CorrespondenceRequestedQuestionnaireType {
  _id: String!
  name: String!
  questions: [CorrespondenceQuestionType!]!
}

# One entry of the timeline: a message or an action.
type CorrespondenceEntryType {
  _id: String!
  sequence: Int!
  # message | action
  kind: String!
  # user | system
  actorType: String!
  createdAt: String!
  createdBy: String
  createdByName: String

  # Messages, and the response. direction: received | sent
  direction: String
  text: String
  messageDate: String
  files: [CorrespondenceFileType!]!

  # Actions. See ConversationActionType in constants/correspondence. Names are as they
  # were at the time.
  actionType: String
  note: String
  # When it changed the state.
  fromState: String
  toState: String
  categoryName: String
  fromCategoryName: String
  toCategoryName: String
  questionnaireNames: [String!]
  followUpAfter: CorrespondenceFollowUpAfterType
  followUpDate: String
}

input CorrespondenceConversationFilter {
  # Conversation number, person's name, phone number or CNIC, or text of the conversation.
  searchText: String
  # Only used for all conversations, not for an inbox.
  states: [String!]
  issueCategoryIds: [String!]
  followUpFrom: String
  followUpTo: String
  startedFrom: String
  startedTo: String
  closedFrom: String
  closedTo: String
  pageIndex: String
  pageSize: String
}

# What was said about one issue category.
input CorrespondenceCallConversationInput {
  issueCategoryId: String!
  # Needed if the person has no conversation about it yet.
  text: String
}

input CorrespondenceQuestionnaireAnswerInput {
  questionnaireId: String!
  text: String!
}

input CorrespondenceFollowUpAfterInput {
  count: Int!
  # day | week | month
  unit: String!
}

input CorrespondenceMessageInput {
  # received | sent
  direction: String!
  text: String
  # When it was received or sent; now if left out.
  messageDate: String
  # Uploads completed beforehand.
  fileIds: [String!]
}

extend type Query {
  # Every conversation, latest activity first.
  pagedCorrespondenceConversations(filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The conversations in an inbox's state, longest waiting first.
  pagedCorrespondenceInboxConversations(inboxId: String!, filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceConversationById(_id: String!): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceCustomerConversations(customerId: String!): [CorrespondenceConversationType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceConversationTimeline(conversationId: String!): [CorrespondenceEntryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The questionnaires that can be requested.
  correspondenceQuestionnaireOptions: [CorrespondenceQuestionnaireNameType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # What to ask the person for the conversation's information request.
  correspondenceRequestedQuestionnaires(conversationId: String!): [CorrespondenceRequestedQuestionnaireType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  # Starts, reopens or continues the person's conversation of each issue category.
  # The answers are kept with the person, to reuse later.
  logCorrespondenceCall(customerId: String!, conversations: [CorrespondenceCallConversationInput!]!, questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]): [CorrespondenceConversationType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The person called again. The message is optional. A closed conversation, and one
  # with a pending followup, then waits for a response.
  recordCorrespondenceCallerFollowUp(conversationId: String!, text: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceMessage(conversationId: String!, message: CorrespondenceMessageInput!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceNote(conversationId: String!, text: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  changeCorrespondenceConversationCategory(conversationId: String!, issueCategoryId: String!, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  requestCorrespondenceInformation(conversationId: String!, questionnaireIds: [String!]!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Posts the answers as one message.
  provideCorrespondenceInformation(conversationId: String!, requestId: String!, answers: [CorrespondenceQuestionnaireAnswerInput!]!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Ends the request without answers. The note says why.
  declineCorrespondenceInformationRequest(conversationId: String!, requestId: String!, note: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceResponse(conversationId: String!, text: String, fileIds: [String!], version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Sends the response back to be changed. The note says why.
  returnCorrespondenceResponse(conversationId: String!, note: String!, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Closes the conversation, or sets the followup date if a followup is required.
  deliverCorrespondenceResponse(conversationId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Left out: no followup is required.
  setCorrespondenceFollowUpRequired(conversationId: String!, after: CorrespondenceFollowUpAfterInput): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Without a next date, the conversation is closed.
  completeCorrespondenceFollowUp(conversationId: String!, note: String!, nextDate: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  closeCorrespondenceConversation(conversationId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  reopenCorrespondenceConversation(conversationId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
