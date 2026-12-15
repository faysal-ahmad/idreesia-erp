import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CancelBaggageCardMutation,
  CancelBaggageCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CANCEL_BAGGAGE_CARD: TypedDocumentNode<
  CancelBaggageCardMutation,
  CancelBaggageCardMutationVariables
> = gql`
  mutation cancelBaggageCard($_id: String!) {
    cancelBaggageCard(_id: $_id) {
      _id
      status
      cancelledAt
      cancelledBy
    }
  }
`;

export default CANCEL_BAGGAGE_CARD;
