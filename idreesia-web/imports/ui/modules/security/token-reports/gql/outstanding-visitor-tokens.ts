import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  OutstandingVisitorTokensQuery,
  OutstandingVisitorTokensQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const OUTSTANDING_VISITOR_TOKENS: TypedDocumentNode<
  OutstandingVisitorTokensQuery,
  OutstandingVisitorTokensQueryVariables
> = gql`
  query outstandingVisitorTokens($tokenType: String!) {
    outstandingVisitorTokens(tokenType: $tokenType) {
      _id
      visitorId
      tokenNumber
      baggageDetails
      vehicleType
      registrationNumber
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

export default OUTSTANDING_VISITOR_TOKENS;
