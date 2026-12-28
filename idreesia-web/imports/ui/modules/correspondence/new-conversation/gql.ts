import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceThreadsMutation,
  AddCorrespondenceThreadsMutationVariables,
  CorrespondenceCustomerLookupQuery,
  CorrespondenceCustomerLookupQueryVariables,
  CreateCorrespondenceCustomerMutation,
  CreateCorrespondenceCustomerMutationVariables,
  StartCorrespondenceConversationMutation,
  StartCorrespondenceConversationMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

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
    }
  }
`;

export const START_CORRESPONDENCE_CONVERSATION: TypedDocumentNode<
  StartCorrespondenceConversationMutation,
  StartCorrespondenceConversationMutationVariables
> = gql`
  mutation startCorrespondenceConversation(
    $customerId: String!
    $threads: [CorrespondenceNewThreadInput!]!
    $questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ) {
    startCorrespondenceConversation(
      customerId: $customerId
      threads: $threads
      questionnaireAnswers: $questionnaireAnswers
    ) {
      _id
    }
  }
`;

export const ADD_CORRESPONDENCE_THREADS: TypedDocumentNode<
  AddCorrespondenceThreadsMutation,
  AddCorrespondenceThreadsMutationVariables
> = gql`
  mutation addCorrespondenceThreads(
    $conversationId: String!
    $threads: [CorrespondenceNewThreadInput!]!
    $questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ) {
    addCorrespondenceThreads(
      conversationId: $conversationId
      threads: $threads
      questionnaireAnswers: $questionnaireAnswers
    ) {
      _id
      threads {
        _id
        issueCategoryId
      }
    }
  }
`;
