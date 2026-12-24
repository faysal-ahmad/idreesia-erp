import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateUserMutation,
  UpdateUserMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_USER: TypedDocumentNode<
  UpdateUserMutation,
  UpdateUserMutationVariables
> = gql`
  mutation updateUser(
    $userId: String!
    $userName: String
    $email: String
    $displayName: String
    $locked: Boolean
    $appEnvironment: String
  ) {
    updateUser(
      userId: $userId
      userName: $userName
      email: $email
      displayName: $displayName
      locked: $locked
      appEnvironment: $appEnvironment
    ) {
      _id
      username
      email
      displayName
      locked
      appEnvironment
      hasChatAccount
      personId
      karkun {
        _id
        sharedData {
          name
        }
      }
    }
  }
`;

export default UPDATE_USER;
