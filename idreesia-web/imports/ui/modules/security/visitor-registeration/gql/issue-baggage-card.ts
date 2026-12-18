import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  IssueBaggageCardMutation,
  IssueBaggageCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Returns what the printed card shows, so it can be printed straight away.
const ISSUE_BAGGAGE_CARD: TypedDocumentNode<IssueBaggageCardMutation, IssueBaggageCardMutationVariables> = gql`
  mutation issueBaggageCard(
    $visitorId: String!
    $boothId: String!
    $baggageDetails: String
    $bagLocation: String!
    $imageData: String
  ) {
    issueBaggageCard(
      visitorId: $visitorId
      boothId: $boothId
      baggageDetails: $baggageDetails
      bagLocation: $bagLocation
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

export default ISSUE_BAGGAGE_CARD;
