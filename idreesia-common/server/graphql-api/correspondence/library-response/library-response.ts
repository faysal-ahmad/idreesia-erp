import gql from 'graphql-tag';

export default gql`
# A response written beforehand, to start from when responding.
type CorrespondenceLibraryResponseType {
  _id: String!
  name: String!
  # Markdown. Either can be empty.
  urduText: String
  englishText: String
  # Without one, it is for conversations of every category.
  issueCategoryId: String
  issueCategory: CorrespondenceIssueCategoryType
  isActive: Boolean!

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  correspondenceLibraryResponses: [CorrespondenceLibraryResponseType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA])
  correspondenceLibraryResponseById(_id: String!): CorrespondenceLibraryResponseType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA])
  # What to offer when responding: the active ones for any of the categories, then
  # those for every category. Without categories, only the latter.
  correspondenceLibraryResponsesToUse(issueCategoryIds: [String!]!): [CorrespondenceLibraryResponseType!]
    @checkPermissions(permissions: [CORRESPONDENCE_RESPOND_TO_CONVERSATIONS])
}

extend type Mutation {
  createCorrespondenceLibraryResponse(name: String!, urduText: String, englishText: String, issueCategoryId: String, isActive: Boolean!): CorrespondenceLibraryResponseType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  updateCorrespondenceLibraryResponse(_id: String!, name: String!, urduText: String, englishText: String, issueCategoryId: String, isActive: Boolean!): CorrespondenceLibraryResponseType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  removeCorrespondenceLibraryResponse(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
}
`;
