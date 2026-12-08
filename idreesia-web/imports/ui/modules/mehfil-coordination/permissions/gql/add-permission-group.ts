import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationPermissionGroupMutation,
  AddMehfilCoordinationPermissionGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_GROUP: TypedDocumentNode<
  AddMehfilCoordinationPermissionGroupMutation,
  AddMehfilCoordinationPermissionGroupMutationVariables
> = gql`
  mutation addMehfilCoordinationPermissionGroup($permissionKey: String!, $groupId: String!) {
    addMehfilCoordinationPermissionGroup(permissionKey: $permissionKey, groupId: $groupId)
  }
`;

export default ADD_PERMISSION_GROUP;
