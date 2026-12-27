import gql from 'graphql-tag';

export default gql`
type CorrespondenceQuestionOptionType {
  _id: String!
  label: String!
}

type CorrespondenceQuestionType {
  _id: String!
  text: String!
  # For the agent, not part of the question.
  helpText: String
  # yes-no | choice | text | duration
  type: String!
  isRequired: Boolean!
  options: [CorrespondenceQuestionOptionType!]!
  # For a follow-up: the question it is under, and which of its answers it is
  # asked for (option ids, or yes / no).
  parentId: String
  askWhen: [String!]!
}

type CorrespondenceQuestionDraftType {
  _id: String!
  issueCategoryId: String!
  questions: [CorrespondenceQuestionType!]!
  # Goes up each time it is saved. Pass it back with any change, which fails if
  # someone else changed the draft since.
  revision: Int!
  updatedAt: String
}

input CorrespondenceQuestionOptionInput {
  _id: String!
  label: String!
}

input CorrespondenceQuestionInput {
  _id: String!
  text: String!
  helpText: String
  type: String!
  isRequired: Boolean!
  options: [CorrespondenceQuestionOptionInput!]
  parentId: String
  askWhen: [String!]
}

extend type Query {
  # The questions used for new conversations; empty when there are none.
  correspondenceActiveQuestions(issueCategoryId: String!): [CorrespondenceQuestionType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_MANAGE_CONVERSATIONS, CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
  correspondenceQuestionDraft(issueCategoryId: String!): CorrespondenceQuestionDraftType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
}

extend type Mutation {
  saveCorrespondenceQuestionDraft(issueCategoryId: String!, questions: [CorrespondenceQuestionInput!]!, revision: Int!): CorrespondenceQuestionDraftType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
  # Copies the draft's questions over the active ones. The draft stays.
  activateCorrespondenceQuestionDraft(issueCategoryId: String!, revision: Int!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES])
}
`;
