import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveCorrespondencePermissionCommitteeMutation,
  RemoveCorrespondencePermissionCommitteeMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_COMMITTEE: TypedDocumentNode<
  RemoveCorrespondencePermissionCommitteeMutation,
  RemoveCorrespondencePermissionCommitteeMutationVariables
> = gql`
  mutation removeCorrespondencePermissionCommittee($permissionKey: String!, $committeeId: String!) {
    removeCorrespondencePermissionCommittee(permissionKey: $permissionKey, committeeId: $committeeId)
  }
`;

export default REMOVE_PERMISSION_COMMITTEE;
