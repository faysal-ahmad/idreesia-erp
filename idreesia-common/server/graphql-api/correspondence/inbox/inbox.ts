import gql from 'graphql-tag';

export default gql`
type CorrespondenceInboxType {
  _id: String!
  name: String!
  description: String
  isActive: Boolean!

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # Every inbox, for reading the conversations in it. Includes inactive ones,
  # which may still have conversations.
  correspondenceInboxes: [CorrespondenceInboxType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])

  # Every inbox, for Administration / Manage Inboxes.
  managedCorrespondenceInboxes: [CorrespondenceInboxType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
  managedCorrespondenceInboxById(_id: String!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
}

extend type Mutation {
  createCorrespondenceInbox(name: String!, description: String, isActive: Boolean!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
  updateCorrespondenceInbox(_id: String!, name: String!, description: String, isActive: Boolean!): CorrespondenceInboxType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_INBOXES])
}
`;
