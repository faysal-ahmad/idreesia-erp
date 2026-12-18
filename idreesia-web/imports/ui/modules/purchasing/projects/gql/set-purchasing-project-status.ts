import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SetPurchasingProjectStatusMutation,
  SetPurchasingProjectStatusMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SET_PURCHASING_PROJECT_STATUS: TypedDocumentNode<
  SetPurchasingProjectStatusMutation,
  SetPurchasingProjectStatusMutationVariables
> = gql`
  mutation setPurchasingProjectStatus($_id: String!, $status: String!) {
    setPurchasingProjectStatus(_id: $_id, status: $status) {
      _id
      status
      version
    }
  }
`;

export default SET_PURCHASING_PROJECT_STATUS;
