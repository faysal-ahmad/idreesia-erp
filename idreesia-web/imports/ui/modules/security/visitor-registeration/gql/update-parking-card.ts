import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateParkingCardMutation,
  UpdateParkingCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Adds what was left out when the card was issued; nothing already set is replaced.
const UPDATE_PARKING_CARD: TypedDocumentNode<
  UpdateParkingCardMutation,
  UpdateParkingCardMutationVariables
> = gql`
  mutation updateParkingCard($_id: String!, $imageData: String!) {
    updateParkingCard(_id: $_id, imageData: $imageData) {
      _id
      bagLocation
      imageUrl
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_PARKING_CARD;
