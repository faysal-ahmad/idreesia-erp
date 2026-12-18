import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  OutstandingBaggageCardsQuery,
  OutstandingBaggageCardsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const OUTSTANDING_BAGGAGE_CARDS: TypedDocumentNode<
  OutstandingBaggageCardsQuery,
  OutstandingBaggageCardsQueryVariables
> = gql`
  query outstandingBaggageCards {
    outstandingBaggageCards {
      _id
      visitorId
      baggageDetails
      bagLocation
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

export default OUTSTANDING_BAGGAGE_CARDS;
