import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  OutstandingParkingCardsQuery,
  OutstandingParkingCardsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const OUTSTANDING_PARKING_CARDS: TypedDocumentNode<
  OutstandingParkingCardsQuery,
  OutstandingParkingCardsQueryVariables
> = gql`
  query outstandingParkingCards {
    outstandingParkingCards {
      _id
      visitorId
      baggageDetails
      bagLocation
      vehicleType
      registrationNumber
      imageUrl
      issuedAt
      issuedBy
      refVisitor {
        _id
        sharedData {
          name
          cnicNumber
          contactNumber1
          imageUrl
        }
      }
    }
  }
`;

export default OUTSTANDING_PARKING_CARDS;
