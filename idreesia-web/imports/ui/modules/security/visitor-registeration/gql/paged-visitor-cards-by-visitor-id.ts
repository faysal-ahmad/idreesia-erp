import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PagedVisitorCardsByVisitorIdQuery,
  PagedVisitorCardsByVisitorIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// One page of a visitor's cards of one type; each carries what its printed card shows, so it
// can be printed again.
const PAGED_VISITOR_CARDS_BY_VISITOR_ID: TypedDocumentNode<
  PagedVisitorCardsByVisitorIdQuery,
  PagedVisitorCardsByVisitorIdQueryVariables
> = gql`
  query pagedVisitorCardsByVisitorId(
    $visitorId: String!
    $cardType: String!
    $pageIndex: Int
    $pageSize: Int
  ) {
    pagedVisitorCardsByVisitorId(
      visitorId: $visitorId
      cardType: $cardType
      pageIndex: $pageIndex
      pageSize: $pageSize
    ) {
      totalResults
      data {
        _id
        visitorId
        cardType
        boothName
        cardNumber
        baggageDetails
        bagLocation
        vehicleType
        registrationNumber
        imageUrl
        status
        issuedAt
        issuedBy
        returnedAt
        returnedBy
        returnedToName
        returnedToCnicNumber
        returnedToImageUrl
        cancelledAt
        cancelledBy
        refVisitor {
          _id
          sharedData {
            name
            parentName
            referenceName
            cnicNumber
            contactNumber1
          }
          visitorData {
            city
            criminalRecord
          }
        }
      }
    }
  }
`;

export default PAGED_VISITOR_CARDS_BY_VISITOR_ID;
