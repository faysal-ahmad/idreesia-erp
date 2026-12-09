import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveMehfilCoordinationPermissionCommitteeMutation,
  RemoveMehfilCoordinationPermissionCommitteeMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_COMMITTEE: TypedDocumentNode<
  RemoveMehfilCoordinationPermissionCommitteeMutation,
  RemoveMehfilCoordinationPermissionCommitteeMutationVariables
> = gql`
  mutation removeMehfilCoordinationPermissionCommittee($permissionKey: String!, $committeeId: String!) {
    removeMehfilCoordinationPermissionCommittee(permissionKey: $permissionKey, committeeId: $committeeId)
  }
`;

export default REMOVE_PERMISSION_COMMITTEE;
