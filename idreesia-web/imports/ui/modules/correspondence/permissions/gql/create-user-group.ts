import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateCorrespondenceUserGroupMutation,
  CreateCorrespondenceUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_USER_GROUP: TypedDocumentNode<CreateCorrespondenceUserGroupMutation, CreateCorrespondenceUserGroupMutationVariables> = gql`
  mutation createCorrespondenceUserGroup($name: String!, $description: String) {
    createCorrespondenceUserGroup(name: $name, description: $description) {
      _id
      name
      description
    }
  }
`;

export default CREATE_USER_GROUP;
