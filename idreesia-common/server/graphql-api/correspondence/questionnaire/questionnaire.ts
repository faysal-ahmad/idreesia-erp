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
  # yes-no | choice | multiple-choice | duration | text
  type: String!
  isRequired: Boolean!
  options: [CorrespondenceQuestionOptionType!]!
  # For a follow-up: the question it is under, and which of its answers it is
  # asked for (option ids, or yes / no).
  parentId: String
  askWhen: [String!]!
}

type CorrespondenceQuestionnaireType {
  _id: String!
  # profile | issue. Can't be changed.
  type: String!
  name: String!
  description: String
  isActive: Boolean!
  # The questions that are asked.
  activeQuestions: [CorrespondenceQuestionType!]!
  # Being designed; copied over the active ones by activating the draft.
  draftQuestions: [CorrespondenceQuestionType!]!
  # Goes up each time the draft is saved. Pass it back when saving or activating
  # it, which fails if someone else saved it since.
  draftRevision: Int!
  hasDraftChanges: Boolean!

  # Only given by correspondenceQuestionnaires.
  issueCategoryNames: [String!]

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# What an agent asks from one questionnaire, and for which of the categories.
type CorrespondenceQuestionnaireToAskType {
  _id: String!
  # profile | issue
  type: String!
  # Ask it about the caller, not the person with the issue. The same one can be asked
  # about both.
  isAboutReporter: Boolean!
  name: String!
  questions: [CorrespondenceQuestionType!]!
  issueCategoryIds: [String!]!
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
  # What to ask in a call about issue categories, in order, each only once for a person.
  # onBehalf: the caller isn't the person with the issue.
  correspondenceQuestionnairesToAsk(issueCategoryIds: [String!]!, onBehalf: Boolean!): [CorrespondenceQuestionnaireToAskType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  correspondenceQuestionnaires: [CorrespondenceQuestionnaireType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA])
  correspondenceQuestionnaireById(_id: String!): CorrespondenceQuestionnaireType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_SETUP_DATA, CORRESPONDENCE_MANAGE_SETUP_DATA])
}

extend type Mutation {
  # The type can't be changed later.
  createCorrespondenceQuestionnaire(type: String!, name: String!, description: String, isActive: Boolean!): CorrespondenceQuestionnaireType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  updateCorrespondenceQuestionnaire(_id: String!, name: String!, description: String, isActive: Boolean!): CorrespondenceQuestionnaireType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  removeCorrespondenceQuestionnaire(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  saveCorrespondenceQuestionnaireDraft(_id: String!, questions: [CorrespondenceQuestionInput!]!, revision: Int!): CorrespondenceQuestionnaireType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
  # Copies the draft over the active questions. The draft stays.
  activateCorrespondenceQuestionnaireDraft(_id: String!, revision: Int!): CorrespondenceQuestionnaireType
    @checkPermissions(permissions: [CORRESPONDENCE_MANAGE_SETUP_DATA])
}
`;
