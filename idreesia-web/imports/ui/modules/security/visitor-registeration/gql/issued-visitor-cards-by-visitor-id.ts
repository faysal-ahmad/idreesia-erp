import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssuedVisitorCardsByVisitorIdQuery,
  IssuedVisitorCardsByVisitorIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ISSUED_VISITOR_CARDS_BY_VISITOR_ID: TypedDocumentNode<
  IssuedVisitorCardsByVisitorIdQuery,
  IssuedVisitorCardsByVisitorIdQueryVariables
> = gql`
  query issuedVisitorCardsByVisitorId($visitorId: String!) {
    issuedVisitorCardsByVisitorId(visitorId: $visitorId) {
      _id
      visitorId
      cardType
      baggageDetails
      bagLocation
      vehicleType
      registrationNumber
      status
      issuedAt
      issuedBy
    }
  }
`;

export default ISSUED_VISITOR_CARDS_BY_VISITOR_ID;
