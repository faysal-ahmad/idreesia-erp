import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationPermissionCommitteeMutation,
  AddMehfilCoordinationPermissionCommitteeMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_COMMITTEE: TypedDocumentNode<
  AddMehfilCoordinationPermissionCommitteeMutation,
  AddMehfilCoordinationPermissionCommitteeMutationVariables
> = gql`
  mutation addMehfilCoordinationPermissionCommittee($permissionKey: String!, $committeeId: String!) {
    addMehfilCoordinationPermissionCommittee(permissionKey: $permissionKey, committeeId: $committeeId)
  }
`;

export default ADD_PERMISSION_COMMITTEE;
