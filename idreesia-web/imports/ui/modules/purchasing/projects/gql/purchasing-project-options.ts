import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PurchasingProjectOptionsQuery,
  PurchasingProjectOptionsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PURCHASING_PROJECT_OPTIONS: TypedDocumentNode<
  PurchasingProjectOptionsQuery,
  PurchasingProjectOptionsQueryVariables
> = gql`
  query purchasingProjectOptions($includeClosed: Boolean) {
    purchasingProjectOptions(includeClosed: $includeClosed) {
      _id
      name
      status
    }
  }
`;

export default PURCHASING_PROJECT_OPTIONS;
