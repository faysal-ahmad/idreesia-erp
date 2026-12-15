import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  VisitorCardByNumberQuery,
  VisitorCardByNumberQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The id of the card with a card number; VISITOR_CARD_BY_ID then loads it, as for a QR code.
const VISITOR_CARD_BY_NUMBER: TypedDocumentNode<
  VisitorCardByNumberQuery,
  VisitorCardByNumberQueryVariables
> = gql`
  query visitorCardByNumber($cardNumber: String!) {
    visitorCardByNumber(cardNumber: $cardNumber) {
      _id
    }
  }
`;

export default VISITOR_CARD_BY_NUMBER;
