import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveMehfilCoordinationPermissionGroupMutation,
  RemoveMehfilCoordinationPermissionGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_GROUP: TypedDocumentNode<
  RemoveMehfilCoordinationPermissionGroupMutation,
  RemoveMehfilCoordinationPermissionGroupMutationVariables
> = gql`
  mutation removeMehfilCoordinationPermissionGroup($permissionKey: String!, $groupId: String!) {
    removeMehfilCoordinationPermissionGroup(permissionKey: $permissionKey, groupId: $groupId)
  }
`;

export default REMOVE_PERMISSION_GROUP;
