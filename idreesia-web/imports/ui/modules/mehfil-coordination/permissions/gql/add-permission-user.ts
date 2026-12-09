import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationPermissionUserMutation,
  AddMehfilCoordinationPermissionUserMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_PERMISSION_USER: TypedDocumentNode<
  AddMehfilCoordinationPermissionUserMutation,
  AddMehfilCoordinationPermissionUserMutationVariables
> = gql`
  mutation addMehfilCoordinationPermissionUser($permissionKey: String!, $karkunId: String!) {
    addMehfilCoordinationPermissionUser(permissionKey: $permissionKey, karkunId: $karkunId)
  }
`;

export default ADD_PERMISSION_USER;
