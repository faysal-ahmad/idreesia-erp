import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateMehfilCoordinationUserGroupMutation,
  CreateMehfilCoordinationUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_USER_GROUP: TypedDocumentNode<CreateMehfilCoordinationUserGroupMutation, CreateMehfilCoordinationUserGroupMutationVariables> = gql`
  mutation createMehfilCoordinationUserGroup($name: String!, $description: String) {
    createMehfilCoordinationUserGroup(name: $name, description: $description) {
      _id
      name
      description
    }
  }
`;

export default CREATE_USER_GROUP;
