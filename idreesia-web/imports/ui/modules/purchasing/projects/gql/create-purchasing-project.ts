import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreatePurchasingProjectMutation,
  CreatePurchasingProjectMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_PURCHASING_PROJECT: TypedDocumentNode<
  CreatePurchasingProjectMutation,
  CreatePurchasingProjectMutationVariables
> = gql`
  mutation createPurchasingProject($name: String!, $description: String, $budget: Float, $startDate: String, $endDate: String) {
    createPurchasingProject(name: $name, description: $description, budget: $budget, startDate: $startDate, endDate: $endDate) {
      _id
    }
  }
`;

export default CREATE_PURCHASING_PROJECT;
