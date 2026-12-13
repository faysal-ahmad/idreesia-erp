import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ReturnBagTokenMutation,
  ReturnBagTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const RETURN_BAG_TOKEN: TypedDocumentNode<
  ReturnBagTokenMutation,
  ReturnBagTokenMutationVariables
> = gql`
  mutation returnBagToken($_id: String!) {
    returnBagToken(_id: $_id) {
      _id
      status
      returnedAt
      returnedBy
    }
  }
`;

export default RETURN_BAG_TOKEN;
