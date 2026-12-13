import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CancelBagTokenMutation,
  CancelBagTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CANCEL_BAG_TOKEN: TypedDocumentNode<
  CancelBagTokenMutation,
  CancelBagTokenMutationVariables
> = gql`
  mutation cancelBagToken($_id: String!) {
    cancelBagToken(_id: $_id) {
      _id
      status
      cancelledAt
      cancelledBy
    }
  }
`;

export default CANCEL_BAG_TOKEN;
