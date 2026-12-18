import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PurchasingProjectByIdQuery,
  PurchasingProjectByIdQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PURCHASING_PROJECT_BY_ID: TypedDocumentNode<
  PurchasingProjectByIdQuery,
  PurchasingProjectByIdQueryVariables
> = gql`
  query purchasingProjectById($_id: String!) {
    purchasingProjectById(_id: $_id) {
      _id
      name
      status
    }
  }
`;

export default PURCHASING_PROJECT_BY_ID;
