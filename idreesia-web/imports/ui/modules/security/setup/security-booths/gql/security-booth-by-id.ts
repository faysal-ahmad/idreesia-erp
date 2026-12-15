import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SecurityBoothByIdQuery,
  SecurityBoothByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_BOOTH_BY_ID: TypedDocumentNode<
  SecurityBoothByIdQuery,
  SecurityBoothByIdQueryVariables
> = gql`
  query securityBoothById($_id: String!) {
    securityBoothById(_id: $_id) {
      _id
      name
      code
      boothType
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export default SECURITY_BOOTH_BY_ID;
