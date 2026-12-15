import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CancelParkingCardMutation,
  CancelParkingCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CANCEL_PARKING_CARD: TypedDocumentNode<
  CancelParkingCardMutation,
  CancelParkingCardMutationVariables
> = gql`
  mutation cancelParkingCard($_id: String!) {
    cancelParkingCard(_id: $_id) {
      _id
      status
      cancelledAt
      cancelledBy
    }
  }
`;

export default CANCEL_PARKING_CARD;
