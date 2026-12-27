import gql from 'graphql-tag';

export default gql`
type CorrespondenceConversationType {
  _id: String!
  conversationNumber: String!
  # active | closed
  status: String!
  inboxId: String!
  inboxName: String
  customerId: String!
  customer: CorrespondenceCustomerType
  issueCategoryIds: [String!]!
  issueCategories: [CorrespondenceIssueCategoryType!]!
  startedAt: String!
  lastActivityAt: String!
  closedAt: String
  # Goes up with every timeline entry. Pass it back to forward, close or
  # categorise, which fail if the conversation has changed since.
  version: Int!
}

type PagedCorrespondenceConversationType {
  totalResults: Int
  data: [CorrespondenceConversationType!]
}

type CorrespondenceCategoryRefType {
  _id: String!
  name: String!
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
  # categories-changed | note-added. Names are as they were at the time.
  actionType: String
  note: String
  inboxName: String
  fromInboxName: String
  toInboxName: String
  categoriesAdded: [CorrespondenceCategoryRefType!]
  categoriesRemoved: [CorrespondenceCategoryRefType!]
}

type CorrespondenceForwardTargetType {
  _id: String!
  name: String!
  description: String
}

input CorrespondenceConversationFilter {
  # Conversation number, customer name, mobile or landline number, or message text.
  searchText: String
  status: String
  issueCategoryId: String
  activeFrom: String
  activeTo: String
  pageIndex: String
  pageSize: String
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
  pagedCorrespondenceConversations(inboxId: String!, filter: CorrespondenceConversationFilter): PagedCorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceConversationById(_id: String!): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceConversationTimeline(conversationId: String!): [CorrespondenceEntryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  correspondenceForwardTargets(conversationId: String!): [CorrespondenceForwardTargetType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  startCorrespondenceConversation(
    inboxId: String!
    customerId: String!
    issueCategoryId: String!
    message: CorrespondenceMessageInput!
  ): CorrespondenceConversationType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceMessage(conversationId: String!, message: CorrespondenceMessageInput!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  addCorrespondenceNote(conversationId: String!, text: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  setCorrespondenceIssueCategories(conversationId: String!, issueCategoryIds: [String!]!, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  forwardCorrespondenceConversation(conversationId: String!, inboxId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  closeCorrespondenceConversation(conversationId: String!, note: String, version: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
