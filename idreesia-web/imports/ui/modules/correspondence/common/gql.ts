import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables,
  CorrespondencePersonLookupQuery,
  CorrespondencePersonLookupQueryVariables,
  CorrespondenceFilledQuestionnairesQuery,
  CorrespondenceFilledQuestionnairesQueryVariables,
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables,
  CorrespondenceLibraryResponsesToUseQuery,
  CorrespondenceLibraryResponsesToUseQueryVariables,
  CorrespondenceQuestionnairesToAskQuery,
  CorrespondenceQuestionnairesToAskQueryVariables,
  CorrespondenceRelationshipsQuery,
  CorrespondenceRelationshipsQueryVariables,
  CreateCorrespondencePersonMutation,
  CreateCorrespondencePersonMutationVariables,
  RemoveCorrespondenceRelationshipMutation,
  RemoveCorrespondenceRelationshipMutationVariables,
  SetCorrespondenceRelationshipMutation,
  SetCorrespondenceRelationshipMutationVariables,
  UpdateCorrespondencePersonMutation,
  UpdateCorrespondencePersonMutationVariables,
  TranslateCorrespondenceTextMutation,
  TranslateCorrespondenceTextMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CORRESPONDENCE_ISSUE_CATEGORIES: TypedDocumentNode<
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables
> = gql`
  query correspondenceIssueCategories {
    correspondenceIssueCategories {
      _id
      name
      isActive
    }
  }
`;

export const CORRESPONDENCE_LIBRARY_RESPONSES_TO_USE: TypedDocumentNode<
  CorrespondenceLibraryResponsesToUseQuery,
  CorrespondenceLibraryResponsesToUseQueryVariables
> = gql`
  query correspondenceLibraryResponsesToUse($issueCategoryIds: [String!]!) {
    correspondenceLibraryResponsesToUse(issueCategoryIds: $issueCategoryIds) {
      _id
      name
      text
      issueCategoryId
    }
  }
`;

export const CORRESPONDENCE_CITIES: TypedDocumentNode<
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables
> = gql`
  query correspondenceCities {
    allCities {
      _id
      name
      country
    }
  }
`;

/** Read it with fetchPolicy "no-cache", as the questions may have changed. */
export const CORRESPONDENCE_QUESTIONNAIRES_TO_ASK: TypedDocumentNode<
  CorrespondenceQuestionnairesToAskQuery,
  CorrespondenceQuestionnairesToAskQueryVariables
> = gql`
  query correspondenceQuestionnairesToAsk($issueCategoryIds: [String!]!, $onBehalf: Boolean!) {
    correspondenceQuestionnairesToAsk(issueCategoryIds: $issueCategoryIds, onBehalf: $onBehalf) {
      _id
      type
      isAboutReporter
      name
      questions {
        _id
        text
        helpText
        type
        isRequired
        options {
          _id
          label
        }
        parentId
        askWhen
      }
      issueCategoryIds
    }
  }
`;

export const CORRESPONDENCE_PERSON_LOOKUP: TypedDocumentNode<
  CorrespondencePersonLookupQuery,
  CorrespondencePersonLookupQueryVariables
> = gql`
  query correspondencePersonLookup(
    $mobileNumber: String
    $cnicNumber: String
    $landlineNumber: String
  ) {
    correspondencePersonLookup(
      mobileNumber: $mobileNumber
      cnicNumber: $cnicNumber
      landlineNumber: $landlineNumber
    ) {
      _id
      name
      mobileNumber
      landlineNumber
      cnicNumber
      city
      country
    }
  }
`;

export const CREATE_CORRESPONDENCE_PERSON: TypedDocumentNode<
  CreateCorrespondencePersonMutation,
  CreateCorrespondencePersonMutationVariables
> = gql`
  mutation createCorrespondencePerson(
    $name: String!
    $mobileNumber: String
    $landlineNumber: String
    $cnicNumber: String
    $city: String
    $country: String
  ) {
    createCorrespondencePerson(
      name: $name
      mobileNumber: $mobileNumber
      landlineNumber: $landlineNumber
      cnicNumber: $cnicNumber
      city: $city
      country: $country
    ) {
      _id
      name
      mobileNumber
      landlineNumber
      cnicNumber
      city
      country
    }
  }
`;

export const UPDATE_CORRESPONDENCE_PERSON: TypedDocumentNode<
  UpdateCorrespondencePersonMutation,
  UpdateCorrespondencePersonMutationVariables
> = gql`
  mutation updateCorrespondencePerson(
    $_id: String!
    $name: String!
    $mobileNumber: String
    $landlineNumber: String
    $cnicNumber: String
    $city: String
    $country: String
  ) {
    updateCorrespondencePerson(
      _id: $_id
      name: $name
      mobileNumber: $mobileNumber
      landlineNumber: $landlineNumber
      cnicNumber: $cnicNumber
      city: $city
      country: $country
    ) {
      _id
      name
      mobileNumber
      landlineNumber
      cnicNumber
      city
      country
    }
  }
`;

export const CORRESPONDENCE_FILLED_QUESTIONNAIRES: TypedDocumentNode<
  CorrespondenceFilledQuestionnairesQuery,
  CorrespondenceFilledQuestionnairesQueryVariables
> = gql`
  query correspondenceFilledQuestionnaires($personId: String!) {
    correspondenceFilledQuestionnaires(personId: $personId) {
      _id
      questionnaireId
      questionnaireName
      text
      answers {
        questionId
        type
        value
      }
      conversationId
      conversationNumber
      answeredAt
      answeredByName
    }
  }
`;

/** Read it with fetchPolicy "no-cache": each has the same _id from the side of either person. */
export const CORRESPONDENCE_RELATIONSHIPS: TypedDocumentNode<
  CorrespondenceRelationshipsQuery,
  CorrespondenceRelationshipsQueryVariables
> = gql`
  query correspondenceRelationships($personId: String!) {
    correspondenceRelationships(personId: $personId) {
      _id
      relationship
      description
      relatedPersonId
      relatedPerson {
        _id
        name
        mobileNumber
        landlineNumber
        cnicNumber
        city
        country
      }
    }
  }
`;

// Without the _id, as it is the same from the side of either person, and Apollo's cache
// would mix the two.
export const SET_CORRESPONDENCE_RELATIONSHIP: TypedDocumentNode<
  SetCorrespondenceRelationshipMutation,
  SetCorrespondenceRelationshipMutationVariables
> = gql`
  mutation setCorrespondenceRelationship(
    $personId: String!
    $relatedPersonId: String!
    $relationship: String!
    $description: String
  ) {
    setCorrespondenceRelationship(
      personId: $personId
      relatedPersonId: $relatedPersonId
      relationship: $relationship
      description: $description
    ) {
      relationship
      description
    }
  }
`;

export const REMOVE_CORRESPONDENCE_RELATIONSHIP: TypedDocumentNode<
  RemoveCorrespondenceRelationshipMutation,
  RemoveCorrespondenceRelationshipMutationVariables
> = gql`
  mutation removeCorrespondenceRelationship($_id: String!) {
    removeCorrespondenceRelationship(_id: $_id)
  }
`;

export const TRANSLATE_CORRESPONDENCE_TEXT: TypedDocumentNode<
  TranslateCorrespondenceTextMutation,
  TranslateCorrespondenceTextMutationVariables
> = gql`
  mutation translateCorrespondenceText($text: String!, $targetLanguage: String!) {
    translateCorrespondenceText(text: $text, targetLanguage: $targetLanguage)
  }
`;
