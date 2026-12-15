import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  VisitorStayByNumberQuery,
  VisitorStayByNumberQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The id of the stay whose card has a number; SEARCH_VISITOR_STAY_BY_ID then loads it, as for
// a QR code.
const VISITOR_STAY_BY_NUMBER: TypedDocumentNode<
  VisitorStayByNumberQuery,
  VisitorStayByNumberQueryVariables
> = gql`
  query visitorStayByNumber($cardNumber: String!) {
    visitorStayByNumber(cardNumber: $cardNumber) {
      _id
    }
  }
`;

export default VISITOR_STAY_BY_NUMBER;
