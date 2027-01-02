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
  urduNote: String
  englishNote: String
}

type CorrespondenceFollowUpAfterType {
  count: Int!
  # day | week | month
  unit: String!
}

# Everything about one matter. A person can have any number of them, also about the same
# issue category.
type CorrespondenceConversationType {
  _id: String!
  conversationNumber: String!
  # Whose issue it is.
  personWithIssueId: String!
  personWithIssue: CorrespondencePersonType
  # Who told us: the same person, unless it was on someone's behalf.
  personReportingId: String!
  personReporting: CorrespondencePersonType
  # What the one reporting is to the one with the issue. Null for the same person.
  relationship: CorrespondenceRelationshipType
  # None only if it was started from a letter.
  issueCategoryIds: [String!]!
  issueCategories: [CorrespondenceIssueCategoryType!]!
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
  # Those given with its responses. At most one is pending.
  peghamTokens: [CorrespondencePeghamTokenType!]!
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

  # Messages. direction: received | sent. Answers have text, which is Markdown with only
  # bold and italics. Letters and what a caller said have those below.
  direction: String
  text: String
  messageDate: String

  # Actions. See ConversationActionType in constants/correspondence. Names are as they
  # were at the time.
  actionType: String
  # A response, a letter or the message of a caller, as Markdown. It has one of them or both.
  urduText: String
  englishText: String
  # Markdown. A note has one of them or both.
  urduNote: String
  englishNote: String
  # When it changed the state.
  fromState: String
  toState: String
  categoryNames: [String!]
  # call | letter: what a note came in. For a conversation that was started: letter, or
  # nothing for a call. Also on the message with the letter's text.
  source: String
  # Who called or wrote, for such a note.
  personReportingId: String
  personReportingName: String
  # For a message with the answers to a questionnaire.
  questionnaireName: String
  # profile | issue
  questionnaireType: String
  # When those are about the person who reported it, not the one with the issue.
  aboutPersonName: String
  # When earlier answers were used: when they were given.
  answeredAt: String
  questionnaireNames: [String!]
  followUpAfter: CorrespondenceFollowUpAfterType
  followUpDate: String
  # The Pegham token that was given with a response, closed or cancelled.
  tokenNumber: String
}

input CorrespondenceConversationFilter {
  # Conversation number, or the name, phone number or CNIC of either person.
  searchText: String
  # Only used for all conversations, not for those in one state.
  states: [String!]
  # Those with any of them.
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

input CorrespondenceFilledAnswerInput {
  questionId: String!
  type: String!
  value: String!
}

# A questionnaire about the person with the issue: either new answers, which are added to
# their history, or earlier ones to use as they are.
input CorrespondenceFilledQuestionnaireInput {
  questionnaireId: String!
  # The earlier answers to use. Leave out the rest then.
  filledQuestionnaireId: String
  # The questions with their answers, as Markdown.
  text: String
  # The same answers by question, to start from another time.
  answers: [CorrespondenceFilledAnswerInput!]
}

input CorrespondenceFollowUpAfterInput {
  count: Int!
  # day | week | month
  unit: String!
}

extend type Query {
  # Every conversation, latest activity first.
  pagedCorrespondenceConversations(filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # The conversations in one state: longest waiting first, followups by date, closed
  # ones latest first.
  pagedCorrespondenceConversationsInState(state: String!, filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  correspondenceConversationById(_id: String!): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # About the person's issues, or reported by them. In any state.
  correspondencePersonConversations(personId: String!): [CorrespondenceConversationType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # About the person's own issues, and not closed. To choose from when they get in touch.
  correspondenceActiveConversations(personWithIssueId: String!): [CorrespondenceConversationType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  correspondenceConversationTimeline(conversationId: String!): [CorrespondenceEntryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # The questionnaires that can be requested.
  correspondenceQuestionnaireOptions: [CorrespondenceQuestionnaireNameType!]
    @checkPermissions(permissions: [CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
  # What to ask the person for the conversation's information request.
  correspondenceRequestedQuestionnaires(conversationId: String!): [CorrespondenceRequestedQuestionnaireType!]
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
}

extend type Mutation {
  # Starts a conversation. If someone calls on another's behalf, how they are related must
  # have been set. One of the texts (Markdown) is needed without questionnaires.
  # reporterQuestionnaires are about the caller, the others about the person with the issue.
  logCorrespondenceCall(personWithIssueId: String!, personReportingId: String!, issueCategoryIds: [String!]!, questionnaires: [CorrespondenceFilledQuestionnaireInput!], reporterQuestionnaires: [CorrespondenceFilledQuestionnaireInput!], urduText: String, englishText: String): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # Adds a call as a note (Markdown) to a conversation that is pending a response.
  addCorrespondenceCallNote(conversationId: String!, personReportingId: String!, urduNote: String, englishNote: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # Starts a conversation about the sender's own issue. One of the texts (Markdown) is needed.
  createCorrespondenceConversationFromLetter(personId: String!, issueCategoryIds: [String!], urduText: String, englishText: String): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
  # Adds a letter as a note (Markdown) to a conversation that is pending a response.
  addCorrespondenceLetterNote(conversationId: String!, urduNote: String, englishNote: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_TRANSCRIBE_LETTERS])
  # The person called again. The message (Markdown) is optional. A conversation with a
  # pending followup then waits for a response. A closed one is refused.
  recordCorrespondenceCallerFollowUp(conversationId: String!, urduText: String, englishText: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # Notes for the team. The state stays the same.
  addCorrespondenceNotes(conversationId: String!, urduNote: String, englishNote: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  requestCorrespondenceInformation(conversationId: String!, questionnaireIds: [String!]!, urduNote: String, englishNote: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
  # Posts the answers, with a message for each questionnaire.
  provideCorrespondenceInformation(conversationId: String!, requestId: String!, questionnaires: [CorrespondenceFilledQuestionnaireInput!]!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # Ends the request without answers. The note says why.
  declineCorrespondenceInformationRequest(conversationId: String!, requestId: String!, urduNote: String, englishNote: String): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # The text is Markdown. Without followUpAfter, no followup is required. assignPeghamToken
  # adds a new token to the texts, and is refused if the conversation has a pending one.
  addCorrespondenceResponse(conversationId: String!, urduText: String, englishText: String, followUpAfter: CorrespondenceFollowUpAfterInput, assignPeghamToken: Boolean, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
  # Replaces the response, as long as it wasn't delivered. Takes the whole response, as above.
  changeCorrespondenceResponse(conversationId: String!, urduText: String, englishText: String, followUpAfter: CorrespondenceFollowUpAfterInput, assignPeghamToken: Boolean, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
  # Closes the conversation, or sets the followup date if a followup is required.
  deliverCorrespondenceResponse(conversationId: String!, urduNote: String, englishNote: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS])
  # The next followup is this long from now. Without followUpAfter, the conversation is closed.
  completeCorrespondenceFollowUp(conversationId: String!, urduNote: String, englishNote: String, followUpAfter: CorrespondenceFollowUpAfterInput, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_FOLLOW_UP])
  closeCorrespondenceConversation(conversationId: String!, urduNote: String, englishNote: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
}
`;
