import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  UpdateSecurityBoothMutation,
  UpdateSecurityBoothMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const UPDATE_SECURITY_BOOTH: TypedDocumentNode<
  UpdateSecurityBoothMutation,
  UpdateSecurityBoothMutationVariables
> = gql`
  mutation updateSecurityBooth($_id: String!, $name: String!) {
    updateSecurityBooth(_id: $_id, name: $name) {
      _id
      name
      boothType
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_SECURITY_BOOTH;
