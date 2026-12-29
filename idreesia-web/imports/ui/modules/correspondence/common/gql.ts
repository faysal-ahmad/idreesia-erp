import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceCitiesQuery,
  CorrespondenceCitiesQueryVariables,
  CorrespondenceCustomerLookupQuery,
  CorrespondenceCustomerLookupQueryVariables,
  CorrespondenceIssueCategoriesQuery,
  CorrespondenceIssueCategoriesQueryVariables,
  CorrespondenceLibraryResponsesToUseQuery,
  CorrespondenceLibraryResponsesToUseQueryVariables,
  CorrespondenceQuestionnairesToAskQuery,
  CorrespondenceQuestionnairesToAskQueryVariables,
  CreateCorrespondenceCustomerMutation,
  CreateCorrespondenceCustomerMutationVariables,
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
  query correspondenceLibraryResponsesToUse($issueCategoryId: String) {
    correspondenceLibraryResponsesToUse(issueCategoryId: $issueCategoryId) {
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
  query correspondenceQuestionnairesToAsk($issueCategoryIds: [String!]!) {
    correspondenceQuestionnairesToAsk(issueCategoryIds: $issueCategoryIds) {
      _id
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

export const CORRESPONDENCE_CUSTOMER_LOOKUP: TypedDocumentNode<
  CorrespondenceCustomerLookupQuery,
  CorrespondenceCustomerLookupQueryVariables
> = gql`
  query correspondenceCustomerLookup(
    $mobileNumber: String
    $cnicNumber: String
    $landlineNumber: String
  ) {
    correspondenceCustomerLookup(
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
      questionnaireAnswers {
        questionnaireId
        text
        answeredAt
      }
    }
  }
`;

export const CREATE_CORRESPONDENCE_CUSTOMER: TypedDocumentNode<
  CreateCorrespondenceCustomerMutation,
  CreateCorrespondenceCustomerMutationVariables
> = gql`
  mutation createCorrespondenceCustomer(
    $name: String!
    $mobileNumber: String
    $landlineNumber: String
    $cnicNumber: String
    $city: String
    $country: String
  ) {
    createCorrespondenceCustomer(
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
      questionnaireAnswers {
        questionnaireId
        text
        answeredAt
      }
    }
  }
`;
