import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RecentVisitorStaysByBoothIdQuery,
  RecentVisitorStaysByBoothIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The last stays added at a night stay booth, with the visitor as the editor takes
// them and as the printed card shows them.
const RECENT_VISITOR_STAYS_BY_BOOTH_ID: TypedDocumentNode<
  RecentVisitorStaysByBoothIdQuery,
  RecentVisitorStaysByBoothIdQueryVariables
> = gql`
  query recentVisitorStaysByBoothId($boothId: String!) {
    recentVisitorStaysByBoothId(boothId: $boothId) {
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

export default RECENT_VISITOR_STAYS_BY_BOOTH_ID;
