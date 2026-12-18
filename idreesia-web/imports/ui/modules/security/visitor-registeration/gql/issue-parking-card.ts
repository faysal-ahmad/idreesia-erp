import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssueParkingCardMutation,
  IssueParkingCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Returns what the printed card shows, so it can be printed straight away.
const ISSUE_PARKING_CARD: TypedDocumentNode<
  IssueParkingCardMutation,
  IssueParkingCardMutationVariables
> = gql`
  mutation issueParkingCard(
    $visitorId: String!
    $boothId: String!
    $vehicleType: String!
    $registrationNumber: String
    $imageData: String
  ) {
    issueParkingCard(
      visitorId: $visitorId
      boothId: $boothId
      vehicleType: $vehicleType
      registrationNumber: $registrationNumber
      imageData: $imageData
    ) {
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
`;

export default ISSUE_PARKING_CARD;
