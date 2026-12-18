import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  VisitorCardByBagLocationQuery,
  VisitorCardByBagLocationQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The id of the outstanding baggage card whose bags are at a location of the booth;
// VISITOR_CARD_BY_ID then loads it, as for a card number.
const VISITOR_CARD_BY_BAG_LOCATION: TypedDocumentNode<
  VisitorCardByBagLocationQuery,
  VisitorCardByBagLocationQueryVariables
> = gql`
  query visitorCardByBagLocation($boothId: String!, $bagLocation: String!) {
    visitorCardByBagLocation(boothId: $boothId, bagLocation: $bagLocation) {
      _id
    }
  }
`;

export default VISITOR_CARD_BY_BAG_LOCATION;
