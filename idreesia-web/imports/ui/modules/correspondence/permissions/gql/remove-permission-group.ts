import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveCorrespondencePermissionGroupMutation,
  RemoveCorrespondencePermissionGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_PERMISSION_GROUP: TypedDocumentNode<
  RemoveCorrespondencePermissionGroupMutation,
  RemoveCorrespondencePermissionGroupMutationVariables
> = gql`
  mutation removeCorrespondencePermissionGroup($permissionKey: String!, $groupId: String!) {
    removeCorrespondencePermissionGroup(permissionKey: $permissionKey, groupId: $groupId)
  }
`;

export default REMOVE_PERMISSION_GROUP;
