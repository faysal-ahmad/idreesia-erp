import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveSecurityBoothMutation,
  RemoveSecurityBoothMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_SECURITY_BOOTH: TypedDocumentNode<
  RemoveSecurityBoothMutation,
  RemoveSecurityBoothMutationVariables
> = gql`
  mutation removeSecurityBooth($_id: String!) {
    removeSecurityBooth(_id: $_id)
  }
`;

export default REMOVE_SECURITY_BOOTH;
