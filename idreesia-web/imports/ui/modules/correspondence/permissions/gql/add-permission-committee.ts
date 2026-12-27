import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondencePermissionCommitteeMutation,
  AddCorrespondencePermissionCommitteeMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_COMMITTEE: TypedDocumentNode<
  AddCorrespondencePermissionCommitteeMutation,
  AddCorrespondencePermissionCommitteeMutationVariables
> = gql`
  mutation addCorrespondencePermissionCommittee($permissionKey: String!, $committeeId: String!) {
    addCorrespondencePermissionCommittee(permissionKey: $permissionKey, committeeId: $committeeId)
  }
`;

export default ADD_PERMISSION_COMMITTEE;
