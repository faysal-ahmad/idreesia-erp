import gql from 'graphql-tag';

export default gql`
type CorrespondenceInboxType {
  _id: String!
  name: String!
  description: String
  # The state of the conversations it lists. Missing on one from before inboxes had it.
  state: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # Every inbox, for reading the conversations in it.
  correspondenceInboxes: [CorrespondenceInboxType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])

  # Every inbox, for Administration / Manage Inboxes.
  managedCorrespondenceInboxes: [CorrespondenceInboxType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
  managedCorrespondenceInboxById(_id: String!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
}

extend type Mutation {
  createCorrespondenceInbox(name: String!, description: String, state: String!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
  updateCorrespondenceInbox(_id: String!, name: String!, description: String, state: String!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
  # The conversations it listed stay.
  removeCorrespondenceInbox(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
}
`;
