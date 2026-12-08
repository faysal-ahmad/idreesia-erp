import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  DeleteMehfilCoordinationKarkunMutation,
  DeleteMehfilCoordinationKarkunMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const DELETE_KARKUN: TypedDocumentNode<
  DeleteMehfilCoordinationKarkunMutation,
  DeleteMehfilCoordinationKarkunMutationVariables
> = gql`
  mutation deleteMehfilCoordinationKarkun($_id: String!) {
    deleteMehfilCoordinationKarkun(_id: $_id)
  }
`;

export default DELETE_KARKUN;
