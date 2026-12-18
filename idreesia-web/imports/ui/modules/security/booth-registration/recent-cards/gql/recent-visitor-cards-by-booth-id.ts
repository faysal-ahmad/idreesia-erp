import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RecentVisitorCardsByBoothIdQuery,
  RecentVisitorCardsByBoothIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The last cards issued at a baggage or parking booth, with the visitor as the editor takes
// them and as the printed card shows them.
const RECENT_VISITOR_CARDS_BY_BOOTH_ID: TypedDocumentNode<
  RecentVisitorCardsByBoothIdQuery,
  RecentVisitorCardsByBoothIdQueryVariables
> = gql`
  query recentVisitorCardsByBoothId($boothId: String!) {
    recentVisitorCardsByBoothId(boothId: $boothId) {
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
      refVisitor {
        _id
        isKarkun
        isEmployee
        sharedData {
          name
          parentName
          referenceName
          cnicNumber
          contactNumber1
          contactNumber2
          imageUrl
        }
        visitorData {
          city
          country
          criminalRecord
        }
      }
    }
  }
`;

export default RECENT_VISITOR_CARDS_BY_BOOTH_ID;
