import gql from 'graphql-tag';

export default gql`
type CorrespondenceCustomerType {
  _id: String!
  name: String!
  # E.164, e.g. +923001234567. There is a mobile number, a landline, or both.
  mobileNumber: String
  # As it was typed.
  landlineNumber: String
  # XXXXX-XXXXXXX-X
  cnicNumber: String
  city: String
  country: String
}

type CorrespondenceCustomerConversationType {
  _id: String!
  conversationNumber: String!
  status: String!
  inboxId: String!
  inboxName: String!
  issueCategories: [CorrespondenceIssueCategoryType!]!
  startedAt: String!
  closedAt: String
}

extend type Query {
  # Everyone who has any of the numbers given. Only a CNIC is one person's.
  correspondenceCustomerLookup(mobileNumber: String, cnicNumber: String, landlineNumber: String): [CorrespondenceCustomerType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])

  # All of a customer's conversations, newest first, across all inboxes.
  correspondenceCustomerConversations(customerId: String!, issueCategoryId: String): [CorrespondenceCustomerConversationType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
}

extend type Mutation {
  createCorrespondenceCustomer(name: String!, mobileNumber: String, landlineNumber: String, cnicNumber: String, city: String, country: String): CorrespondenceCustomerType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
  updateCorrespondenceCustomer(_id: String!, name: String!, mobileNumber: String, landlineNumber: String, cnicNumber: String, city: String, country: String): CorrespondenceCustomerType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_CONVERSATIONS])
}
`;
