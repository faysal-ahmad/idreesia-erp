import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondencePermissionGroupMutation,
  AddCorrespondencePermissionGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_GROUP: TypedDocumentNode<
  AddCorrespondencePermissionGroupMutation,
  AddCorrespondencePermissionGroupMutationVariables
> = gql`
  mutation addCorrespondencePermissionGroup($permissionKey: String!, $groupId: String!) {
    addCorrespondencePermissionGroup(permissionKey: $permissionKey, groupId: $groupId)
  }
`;

export default ADD_PERMISSION_GROUP;
