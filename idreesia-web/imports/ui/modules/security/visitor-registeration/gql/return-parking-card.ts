import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ReturnParkingCardMutation,
  ReturnParkingCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const RETURN_PARKING_CARD: TypedDocumentNode<
  ReturnParkingCardMutation,
  ReturnParkingCardMutationVariables
> = gql`
  mutation returnParkingCard(
    $_id: String!
    $returnedToName: String
    $returnedToCnicNumber: String
    $returnedToImageData: String
  ) {
    returnParkingCard(
      _id: $_id
      returnedToName: $returnedToName
      returnedToCnicNumber: $returnedToCnicNumber
      returnedToImageData: $returnedToImageData
    ) {
      _id
      status
      returnedAt
      returnedBy
      returnedToName
      returnedToCnicNumber
      returnedToImageUrl
    }
  }
`;

export default RETURN_PARKING_CARD;
