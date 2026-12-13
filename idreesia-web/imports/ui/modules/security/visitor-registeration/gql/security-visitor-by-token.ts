import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityVisitorByTokenQuery,
  SecurityVisitorByTokenQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// The outstanding token and the visitor holding it, with what the result card renders.
const SECURITY_VISITOR_BY_TOKEN: TypedDocumentNode<
  SecurityVisitorByTokenQuery,
  SecurityVisitorByTokenQueryVariables
> = gql`
  query securityVisitorByToken($tokenType: String!, $tokenNumber: String!) {
    securityVisitorByToken(tokenType: $tokenType, tokenNumber: $tokenNumber) {
      _id
      refVisitor {
        _id
        isKarkun
        isEmployee
        sharedData {
          name
          parentName
          cnicNumber
          contactNumber1
          contactNumber2
          imageUrl
        }
        visitorData {
          city
          country
        }
      }
    }
  }
`;

export default SECURITY_VISITOR_BY_TOKEN;
