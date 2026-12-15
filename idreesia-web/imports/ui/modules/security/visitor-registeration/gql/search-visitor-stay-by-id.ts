import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SearchVisitorStayByIdQuery,
  SearchVisitorStayByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// A night stay by what its card's barcode holds: everything about it, with the visitor as the
// result card renders them and as the printed card shows them.
const SEARCH_VISITOR_STAY_BY_ID: TypedDocumentNode<
  SearchVisitorStayByIdQuery,
  SearchVisitorStayByIdQueryVariables
> = gql`
  query searchVisitorStayById($_id: String!) {
    visitorStayById(_id: $_id) {
      _id
      visitorId
      cardNumber
      fromDate
      toDate
      numOfDays
      stayReason
      stayAllowedBy
      dutyName
      shiftName
      cancelledDate
      isExpired
      createdAt
      createdBy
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

export default SEARCH_VISITOR_STAY_BY_ID;
