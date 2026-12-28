import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CorrespondenceCustomerLookupQuery,
  CorrespondenceCustomerLookupQueryVariables,
  CreateCorrespondenceCustomerMutation,
  CreateCorrespondenceCustomerMutationVariables,
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables,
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

export const LOG_CORRESPONDENCE_CALL: TypedDocumentNode<
  LogCorrespondenceCallMutation,
  LogCorrespondenceCallMutationVariables
> = gql`
  mutation logCorrespondenceCall(
    $customerId: String!
    $conversations: [CorrespondenceCallConversationInput!]!
    $questionnaireAnswers: [CorrespondenceQuestionnaireAnswerInput!]
  ) {
    logCorrespondenceCall(
      customerId: $customerId
      conversations: $conversations
      questionnaireAnswers: $questionnaireAnswers
    ) {
      _id
    }
  }
`;
