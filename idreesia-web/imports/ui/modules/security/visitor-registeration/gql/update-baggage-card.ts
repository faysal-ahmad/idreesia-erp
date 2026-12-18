import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateBaggageCardMutation,
  UpdateBaggageCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Adds what was left out when the card was issued; nothing already set is replaced.
const UPDATE_BAGGAGE_CARD: TypedDocumentNode<
  UpdateBaggageCardMutation,
  UpdateBaggageCardMutationVariables
> = gql`
  mutation updateBaggageCard($_id: String!, $bagLocation: String, $imageData: String) {
    updateBaggageCard(_id: $_id, bagLocation: $bagLocation, imageData: $imageData) {
      _id
      bagLocation
      imageUrl
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_BAGGAGE_CARD;
