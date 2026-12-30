import gql from 'graphql-tag';

export default gql`
# A questionnaire of an issue category.
type CorrespondenceCategoryQuestionnaireType {
  _id: String!
  name: String!
  isActive: Boolean!
}

type CorrespondenceIssueCategoryType {
  _id: String!
  name: String!
  description: String
  isActive: Boolean!

  # Only given by managedCorrespondenceIssueCategories.
  questionnaires: [CorrespondenceCategoryQuestionnaireType!]

  # The profile questionnaire to ask when a person reports their own issue.
  ownIssueProfileId: String
  # Those to ask about each of the two when someone reports it for someone else.
  personWithIssueProfileId: String
  personReportingProfileId: String

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

extend type Query {
  # For picking and filtering, by everyone who can read conversations. Includes
  # inactive categories, which old conversations may have.
  correspondenceIssueCategories: [CorrespondenceIssueCategoryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  managedCorrespondenceIssueCategories: [CorrespondenceIssueCategoryType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA])
}

extend type Mutation {
  createCorrespondenceIssueCategory(name: String!, description: String, isActive: Boolean!, questionnaireIds: [String!], ownIssueProfileId: String, personWithIssueProfileId: String, personReportingProfileId: String): CorrespondenceIssueCategoryType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  # Replaces all the values: what is left out is cleared.
  updateCorrespondenceIssueCategory(_id: String!, name: String!, description: String, isActive: Boolean!, questionnaireIds: [String!], ownIssueProfileId: String, personWithIssueProfileId: String, personReportingProfileId: String): CorrespondenceIssueCategoryType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  removeCorrespondenceIssueCategory(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
}
`;
