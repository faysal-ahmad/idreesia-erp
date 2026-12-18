import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdatePurchasingProjectMutation,
  UpdatePurchasingProjectMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_PURCHASING_PROJECT: TypedDocumentNode<
  UpdatePurchasingProjectMutation,
  UpdatePurchasingProjectMutationVariables
> = gql`
  mutation updatePurchasingProject($_id: String!, $version: Int!, $name: String!, $description: String, $budget: Float, $startDate: String, $endDate: String) {
    updatePurchasingProject(_id: $_id, version: $version, name: $name, description: $description, budget: $budget, startDate: $startDate, endDate: $endDate) {
      _id
      version
    }
  }
`;

export default UPDATE_PURCHASING_PROJECT;
