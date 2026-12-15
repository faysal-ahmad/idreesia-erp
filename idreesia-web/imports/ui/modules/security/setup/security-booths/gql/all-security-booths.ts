import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AllSecurityBoothsQuery,
  AllSecurityBoothsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ALL_SECURITY_BOOTHS: TypedDocumentNode<
  AllSecurityBoothsQuery,
  AllSecurityBoothsQueryVariables
> = gql`
  query allSecurityBooths {
    allSecurityBooths {
      _id
      name
      code
      boothType
    }
  }
`;

export default ALL_SECURITY_BOOTHS;
