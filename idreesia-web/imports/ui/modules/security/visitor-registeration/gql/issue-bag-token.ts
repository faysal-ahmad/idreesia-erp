import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssueBagTokenMutation,
  IssueBagTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ISSUE_BAG_TOKEN: TypedDocumentNode<
  IssueBagTokenMutation,
  IssueBagTokenMutationVariables
> = gql`
  mutation issueBagToken(
    $visitorId: String!
    $tokenNumber: String!
    $baggageDetails: String
  ) {
    issueBagToken(
      visitorId: $visitorId
      tokenNumber: $tokenNumber
      baggageDetails: $baggageDetails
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

export default ISSUE_BAG_TOKEN;
