import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteCorrespondenceUserGroupMutation,
  DeleteCorrespondenceUserGroupMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const DELETE_USER_GROUP: TypedDocumentNode<DeleteCorrespondenceUserGroupMutation, DeleteCorrespondenceUserGroupMutationVariables> = gql`
  mutation deleteCorrespondenceUserGroup($_id: String!) {
    deleteCorrespondenceUserGroup(_id: $_id)
  }
`;

export default DELETE_USER_GROUP;
