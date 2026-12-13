import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PagedVisitorReportQuery,
  PagedVisitorReportQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PAGED_VISITOR_REPORT: TypedDocumentNode<
  PagedVisitorReportQuery,
  PagedVisitorReportQueryVariables
> = gql`
  query pagedVisitorReport($queryString: String!) {
    pagedVisitorReport(queryString: $queryString) {
      totalResults
      data {
        _id
        latestActivityDate
        visitor {
          _id
          sharedData {
            name
            cnicNumber
            imageUrl
          }
          visitorData {
            city
            country
            criminalRecord
            otherNotes
          }
        }
        stays {
          _id
          fromDate
          toDate
          numOfDays
          stayReason
          stayAllowedBy
        }
        bagTokens {
          _id
          tokenNumber
          baggageDetails
          status
          issuedAt
          issuedBy
          returnedAt
        }
        parkingTokens {
          _id
          tokenNumber
          vehicleType
          registrationNumber
          status
          issuedAt
          issuedBy
          returnedAt
        }
      }
    }
  }
`;

export default PAGED_VISITOR_REPORT;
