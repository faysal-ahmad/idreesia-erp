import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  VisitorTokensByVisitorIdQuery,
  VisitorTokensByVisitorIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const VISITOR_TOKENS_BY_VISITOR_ID: TypedDocumentNode<
  VisitorTokensByVisitorIdQuery,
  VisitorTokensByVisitorIdQueryVariables
> = gql`
  query visitorTokensByVisitorId($visitorId: String!) {
    visitorTokensByVisitorId(visitorId: $visitorId) {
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
      returnedAt
      returnedBy
      cancelledAt
      cancelledBy
    }
  }
`;

export default VISITOR_TOKENS_BY_VISITOR_ID;
