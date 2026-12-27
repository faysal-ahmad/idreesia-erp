import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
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
    $inboxId: String!
    $customerId: String!
    $issueCategoryId: String!
    $message: CorrespondenceMessageInput!
  ) {
    startCorrespondenceConversation(
      inboxId: $inboxId
      customerId: $customerId
      issueCategoryId: $issueCategoryId
      message: $message
    ) {
      _id
    }
  }
`;
