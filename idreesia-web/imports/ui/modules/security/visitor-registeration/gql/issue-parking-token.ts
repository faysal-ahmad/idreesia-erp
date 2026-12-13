import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssueParkingTokenMutation,
  IssueParkingTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ISSUE_PARKING_TOKEN: TypedDocumentNode<
  IssueParkingTokenMutation,
  IssueParkingTokenMutationVariables
> = gql`
  mutation issueParkingToken(
    $visitorId: String!
    $tokenNumber: String!
    $vehicleType: String!
    $registrationNumber: String
  ) {
    issueParkingToken(
      visitorId: $visitorId
      tokenNumber: $tokenNumber
      vehicleType: $vehicleType
      registrationNumber: $registrationNumber
    ) {
      _id
      visitorId
      tokenType
      tokenNumber
      baggageDetails
      vehicleType
      registrationNumber
      status
      issuedAt
      issuedBy
    }
  }
`;

export default ISSUE_PARKING_TOKEN;
