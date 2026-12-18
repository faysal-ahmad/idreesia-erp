import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeletePurchasingProjectMutation,
  DeletePurchasingProjectMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const DELETE_PURCHASING_PROJECT: TypedDocumentNode<
  DeletePurchasingProjectMutation,
  DeletePurchasingProjectMutationVariables
> = gql`
  mutation deletePurchasingProject($_id: String!) {
    deletePurchasingProject(_id: $_id)
  }
`;

export default DELETE_PURCHASING_PROJECT;
