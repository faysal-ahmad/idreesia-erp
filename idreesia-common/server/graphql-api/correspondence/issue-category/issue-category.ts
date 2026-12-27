import gql from 'graphql-tag';

export default gql`
type CorrespondenceIssueCategoryType {
  _id: String!
  name: String!
  description: String
  isActive: Boolean!

  # Only given by managedCorrespondenceIssueCategories.
  questionCount: Int
  hasDraftChanges: Boolean

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # For picking and filtering, by everyone who can read conversations. Includes
  # inactive categories, which old conversations may have.
  correspondenceIssueCategories: [CorrespondenceIssueCategoryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS])
  managedCorrespondenceIssueCategories: [CorrespondenceIssueCategoryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
}

extend type Mutation {
  createCorrespondenceIssueCategory(name: String!, description: String, isActive: Boolean!): CorrespondenceIssueCategoryType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
  updateCorrespondenceIssueCategory(_id: String!, name: String!, description: String, isActive: Boolean!): CorrespondenceIssueCategoryType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
  removeCorrespondenceIssueCategory(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
}
`;
