import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssuedVisitorTokensByVisitorIdQuery,
  IssuedVisitorTokensByVisitorIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ISSUED_VISITOR_TOKENS_BY_VISITOR_ID: TypedDocumentNode<
  IssuedVisitorTokensByVisitorIdQuery,
  IssuedVisitorTokensByVisitorIdQueryVariables
> = gql`
  query issuedVisitorTokensByVisitorId($visitorId: String!) {
    issuedVisitorTokensByVisitorId(visitorId: $visitorId) {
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

export default ISSUED_VISITOR_TOKENS_BY_VISITOR_ID;
