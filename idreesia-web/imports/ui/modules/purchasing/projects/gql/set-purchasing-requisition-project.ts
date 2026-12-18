import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SetPurchasingRequisitionProjectMutation,
  SetPurchasingRequisitionProjectMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SET_PURCHASING_REQUISITION_PROJECT: TypedDocumentNode<
  SetPurchasingRequisitionProjectMutation,
  SetPurchasingRequisitionProjectMutationVariables
> = gql`
  mutation setPurchasingRequisitionProject($_id: String!, $projectId: String) {
    setPurchasingRequisitionProject(_id: $_id, projectId: $projectId) {
      _id
      projectId
      project {
        _id
        name
      }
      version
    }
  }
`;

export default SET_PURCHASING_REQUISITION_PROJECT;
