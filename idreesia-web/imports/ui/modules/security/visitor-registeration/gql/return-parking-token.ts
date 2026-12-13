import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ReturnParkingTokenMutation,
  ReturnParkingTokenMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const RETURN_PARKING_TOKEN: TypedDocumentNode<
  ReturnParkingTokenMutation,
  ReturnParkingTokenMutationVariables
> = gql`
  mutation returnParkingToken($_id: String!) {
    returnParkingToken(_id: $_id) {
      _id
      status
      returnedAt
      returnedBy
    }
  }
`;

export default RETURN_PARKING_TOKEN;
