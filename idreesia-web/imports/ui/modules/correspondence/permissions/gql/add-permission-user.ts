import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondencePermissionUserMutation,
  AddCorrespondencePermissionUserMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_USER: TypedDocumentNode<
  AddCorrespondencePermissionUserMutation,
  AddCorrespondencePermissionUserMutationVariables
> = gql`
  mutation addCorrespondencePermissionUser($permissionKey: String!, $karkunId: String!) {
    addCorrespondencePermissionUser(permissionKey: $permissionKey, karkunId: $karkunId)
  }
`;

export default ADD_PERMISSION_USER;
