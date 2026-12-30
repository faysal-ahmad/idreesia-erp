import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveCorrespondencePermissionUserMutation,
  RemoveCorrespondencePermissionUserMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_USER: TypedDocumentNode<
  RemoveCorrespondencePermissionUserMutation,
  RemoveCorrespondencePermissionUserMutationVariables
> = gql`
  mutation removeCorrespondencePermissionUser($permissionKey: String!, $userId: String!) {
    removeCorrespondencePermissionUser(permissionKey: $permissionKey, userId: $userId)
  }
`;

export default REMOVE_PERMISSION_USER;
