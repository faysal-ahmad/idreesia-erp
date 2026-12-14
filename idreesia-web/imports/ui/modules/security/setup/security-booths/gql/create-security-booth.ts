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
  mutation createSecurityBooth($name: String!, $boothType: String!) {
    createSecurityBooth(name: $name, boothType: $boothType) {
      _id
      name
      boothType
    }
  }
`;

export default CREATE_SECURITY_BOOTH;
