import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CreateSecurityBoothMutation,
  CreateSecurityBoothMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CREATE_SECURITY_BOOTH: TypedDocumentNode<
  CreateSecurityBoothMutation,
  CreateSecurityBoothMutationVariables
> = gql`
  mutation createSecurityBooth($name: String!, $code: String!, $boothType: String!) {
    createSecurityBooth(name: $name, code: $code, boothType: $boothType) {
      _id
      name
      code
      boothType
    }
  }
`;

export default CREATE_SECURITY_BOOTH;
