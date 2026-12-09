import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateMehfilCoordinationUserGroupMutation,
  UpdateMehfilCoordinationUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_USER_GROUP: TypedDocumentNode<UpdateMehfilCoordinationUserGroupMutation, UpdateMehfilCoordinationUserGroupMutationVariables> = gql`
  mutation updateMehfilCoordinationUserGroup($_id: String!, $name: String!, $description: String) {
    updateMehfilCoordinationUserGroup(_id: $_id, name: $name, description: $description) {
      _id
      name
      description
    }
  }
`;

export default UPDATE_USER_GROUP;
