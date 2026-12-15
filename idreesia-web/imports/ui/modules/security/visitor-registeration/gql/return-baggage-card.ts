import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ReturnBaggageCardMutation,
  ReturnBaggageCardMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const RETURN_BAGGAGE_CARD: TypedDocumentNode<
  ReturnBaggageCardMutation,
  ReturnBaggageCardMutationVariables
> = gql`
  mutation returnBaggageCard(
    $_id: String!
    $returnedToName: String
    $returnedToCnicNumber: String
    $returnedToImageData: String
  ) {
    returnBaggageCard(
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

export default RETURN_BAGGAGE_CARD;
