import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateCorrespondenceUserGroupMutation,
  UpdateCorrespondenceUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_USER_GROUP: TypedDocumentNode<UpdateCorrespondenceUserGroupMutation, UpdateCorrespondenceUserGroupMutationVariables> = gql`
  mutation updateCorrespondenceUserGroup($_id: String!, $name: String!, $description: String) {
    updateCorrespondenceUserGroup(_id: $_id, name: $name, description: $description) {
      _id
      name
      description
    }
  }
`;

export default UPDATE_USER_GROUP;
