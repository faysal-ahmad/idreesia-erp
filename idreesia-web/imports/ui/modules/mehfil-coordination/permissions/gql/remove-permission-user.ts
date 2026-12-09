import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveMehfilCoordinationPermissionUserMutation,
  RemoveMehfilCoordinationPermissionUserMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_USER: TypedDocumentNode<
  RemoveMehfilCoordinationPermissionUserMutation,
  RemoveMehfilCoordinationPermissionUserMutationVariables
> = gql`
  mutation removeMehfilCoordinationPermissionUser($permissionKey: String!, $userId: String!) {
    removeMehfilCoordinationPermissionUser(permissionKey: $permissionKey, userId: $userId)
  }
`;

export default REMOVE_PERMISSION_USER;
