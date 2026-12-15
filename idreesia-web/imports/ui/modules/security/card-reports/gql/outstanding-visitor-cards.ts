import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  OutstandingVisitorCardsQuery,
  OutstandingVisitorCardsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const OUTSTANDING_VISITOR_CARDS: TypedDocumentNode<
  OutstandingVisitorCardsQuery,
  OutstandingVisitorCardsQueryVariables
> = gql`
  query outstandingVisitorCards($cardType: String!) {
    outstandingVisitorCards(cardType: $cardType) {
      _id
      visitorId
      baggageDetails
      vehicleType
      registrationNumber
      imageUrl
      issuedAt
      issuedBy
      refVisitor {
        _id
        sharedData {
          name
          cnicNumber
          contactNumber1
          imageUrl
        }
      }
    }
  }
`;

export default OUTSTANDING_VISITOR_CARDS;
