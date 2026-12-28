import gql from 'graphql-tag';

export default gql`
# The messages and actions about one issue category of a conversation.
type CorrespondenceThreadType {
  _id: String!
  conversationId: String!
  issueCategoryId: String!
  issueCategory: CorrespondenceIssueCategoryType
  inboxId: String!
  inboxName: String
  # active | closed
  status: String!
  startedAt: String!
  lastActivityAt: String!
  closedAt: String
  # Only while another inbox is getting information from the person.
  informationRequest: CorrespondenceInformationRequestType
  # Goes up with every timeline entry. Pass it back to forward, close, reopen
  # or change the category, which fail if the thread has changed since.
  version: Int!
}

type CorrespondenceQuestionnaireNameType {
  _id: String!
  name: String!
}

# Questionnaires the thread's inbox was asked to get answered by the person.
type CorrespondenceInformationRequestType {
  _id: String!
  questionnaires: [CorrespondenceQuestionnaireNameType!]!
  # The inbox that asked, which the thread goes back to.
  inboxId: String!
  inboxName: String
  note: String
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

  # Messages. direction: received | sent
  direction: String
  text: String
  messageDate: String
  files: [CorrespondenceFileType!]!

  # Actions. actionType: started | forwarded | closed | reopened |
  # category-changed | followed-up | note-added | information-requested |
  # information-provided | information-not-provided. Names are as they were at the time.
  actionType: String
  note: String
  inboxName: String
  fromInboxName: String
  toInboxName: String
  categoryName: String
  fromCategoryName: String
  toCategoryName: String
  questionnaireNames: [String!]
}

type CorrespondenceForwardTargetType {
  _id: String!
  name: String!
  description: String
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
  correspondenceThreadTimeline(threadId: String!): [CorrespondenceEntryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # For forwarding, and for requesting information.
  correspondenceForwardTargets(threadId: String!): [CorrespondenceForwardTargetType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The questionnaires that can be requested.
  correspondenceQuestionnaireOptions: [CorrespondenceQuestionnaireNameType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # What to ask the person for the thread's information request.
  correspondenceRequestedQuestionnaires(threadId: String!): [CorrespondenceRequestedQuestionnaireType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  addCorrespondenceMessage(threadId: String!, message: CorrespondenceMessageInput!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # The person got in touch again. The message is optional. Reopens the thread
  # if it is closed; fails if the whole conversation is.
  recordCorrespondenceFollowUp(threadId: String!, text: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceNote(threadId: String!, text: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  changeCorrespondenceThreadCategory(threadId: String!, issueCategoryId: String!, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  forwardCorrespondenceThread(threadId: String!, inboxId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Moves the thread to an inbox that gets the questionnaires answered.
  requestCorrespondenceInformation(threadId: String!, questionnaireIds: [String!]!, inboxId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Posts the answers as one message and moves the thread back.
  provideCorrespondenceInformation(threadId: String!, requestId: String!, answers: [CorrespondenceQuestionnaireAnswerInput!]!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  # Moves the thread back without answers. The note says why.
  declineCorrespondenceInformationRequest(threadId: String!, requestId: String!, note: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  closeCorrespondenceThread(threadId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  reopenCorrespondenceThread(threadId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
