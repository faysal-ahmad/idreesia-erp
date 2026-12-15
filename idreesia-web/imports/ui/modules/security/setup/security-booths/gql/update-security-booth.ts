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
  mutation updateSecurityBooth($_id: String!, $name: String!, $code: String!) {
    updateSecurityBooth(_id: $_id, name: $name, code: $code) {
      _id
      name
      code
      boothType
      createdAt
      createdBy
      updatedAt
      updatedBy
    }
  }
`;

export default UPDATE_SECURITY_BOOTH;
