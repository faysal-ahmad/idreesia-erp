import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  VisitorCardByIdQuery,
  VisitorCardByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// A card by what its barcode holds: everything about it, with the visitor as the result card
// renders them and as the printed card shows them.
const VISITOR_CARD_BY_ID: TypedDocumentNode<VisitorCardByIdQuery, VisitorCardByIdQueryVariables> =
  gql`
    query visitorCardById($_id: String!) {
      visitorCardById(_id: $_id) {
        _id
        visitorId
        cardType
        boothName
        cardNumber
        baggageDetails
        bagLocation
        vehicleType
        registrationNumber
        imageUrl
        status
        issuedAt
        issuedBy
        returnedAt
        returnedBy
        returnedToName
        returnedToCnicNumber
        returnedToImageUrl
        cancelledAt
        cancelledBy
        refVisitor {
          _id
          isKarkun
          isEmployee
          sharedData {
            name
            parentName
            referenceName
            cnicNumber
            contactNumber1
            contactNumber2
            imageUrl
          }
          visitorData {
            city
            country
            criminalRecord
          }
        }
      }
    }
  `;

export default VISITOR_CARD_BY_ID;
