import gql from 'graphql-tag';

export default gql`
type CorrespondenceFilledAnswerType {
  questionId: String!
  # The type the question had.
  type: String!
  value: String!
}

# A questionnaire as a person answered it once.
type CorrespondenceFilledQuestionnaireType {
  _id: String!
  personId: String!
  questionnaireId: String!
  # As it was then.
  questionnaireName: String!
  # The questions with their answers, as Markdown.
  text: String!
  answers: [CorrespondenceFilledAnswerType!]!
  conversationId: String!
  conversationNumber: String
  answeredAt: String!
  # The user who recorded it.
  answeredBy: String!
  answeredByName: String
}

# How two people are related, from the side of the first.
type CorrespondenceRelationshipType {
  _id: String!
  personId: String!
  relatedPersonId: String!
  relatedPerson: CorrespondencePersonType
  # What the first is to the second. See PersonRelationship in constants/correspondence.
  relationship: String!
  # Only for "other".
  description: String
}

type CorrespondencePersonType {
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
  # About their issues or reported by them, in any state.
  conversationCount: Int!
}

type PagedCorrespondencePersonType {
  totalResults: Int
  data: [CorrespondencePersonType!]
}

extend type Query {
  # Everyone, by name. The text is part of a name, phone number or CNIC.
  pagedCorrespondencePeople(searchText: String, pageIndex: String, pageSize: String): PagedCorrespondencePersonType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  correspondencePersonById(_id: String!): CorrespondencePersonType
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # Every questionnaire about the person, each time it was answered, latest first.
  correspondenceFilledQuestionnaires(personId: String!): [CorrespondenceFilledQuestionnaireType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # Everyone the person is related to, from the person's side.
  correspondenceRelationships(personId: String!): [CorrespondenceRelationshipType!]
    @checkPermissions(permissions: [CORRESPONDENCE_VIEW_CONVERSATIONS, CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # Everyone who has any of the numbers given. Only a CNIC is one person's.
  correspondencePersonLookup(mobileNumber: String, cnicNumber: String, landlineNumber: String): [CorrespondencePersonType!]
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS])
}

extend type Mutation {
  createCorrespondencePerson(name: String!, mobileNumber: String, landlineNumber: String, cnicNumber: String, city: String, country: String): CorrespondencePersonType
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS])
  updateCorrespondencePerson(_id: String!, name: String!, mobileNumber: String, landlineNumber: String, cnicNumber: String, city: String, country: String): CorrespondencePersonType
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  # Says what the first person is to the second, in place of what was recorded before. The
  # description is needed for "other".
  setCorrespondenceRelationship(personId: String!, relatedPersonId: String!, relationship: String!, description: String): CorrespondenceRelationshipType
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
  removeCorrespondenceRelationship(_id: String!): Boolean
    @checkPermissions(permissions: [CORRESPONDENCE_CORRESPOND_WITH_CALLERS, CORRESPONDENCE_TRANSCRIBE_LETTERS, CORRESPONDENCE_RESPOND_TO_CONVERSATIONS, CORRESPONDENCE_FOLLOW_UP])
}
`;
