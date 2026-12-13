import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  CancelParkingTokenMutation,
  CancelParkingTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const CANCEL_PARKING_TOKEN: TypedDocumentNode<
  CancelParkingTokenMutation,
  CancelParkingTokenMutationVariables
> = gql`
  mutation cancelParkingToken($_id: String!) {
    cancelParkingToken(_id: $_id) {
      _id
      status
      cancelledAt
      cancelledBy
    }
  }
`;

export default CANCEL_PARKING_TOKEN;
