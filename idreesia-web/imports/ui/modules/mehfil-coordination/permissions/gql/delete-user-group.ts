import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteMehfilCoordinationUserGroupMutation,
  DeleteMehfilCoordinationUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const DELETE_USER_GROUP: TypedDocumentNode<DeleteMehfilCoordinationUserGroupMutation, DeleteMehfilCoordinationUserGroupMutationVariables> = gql`
  mutation deleteMehfilCoordinationUserGroup($_id: String!) {
    deleteMehfilCoordinationUserGroup(_id: $_id)
  }
`;

export default DELETE_USER_GROUP;
