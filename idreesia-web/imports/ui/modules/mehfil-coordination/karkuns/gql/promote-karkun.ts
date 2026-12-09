import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  PromoteMehfilCoordinationKarkunMutation,
  PromoteMehfilCoordinationKarkunMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const PROMOTE_KARKUN: TypedDocumentNode<
  PromoteMehfilCoordinationKarkunMutation,
  PromoteMehfilCoordinationKarkunMutationVariables
> = gql`
  mutation promoteMehfilCoordinationKarkun(
    $_id: String!
    $cityLocationId: String!
    $mehfilLocationId: String
  ) {
    promoteMehfilCoordinationKarkun(
      _id: $_id
      cityLocationId: $cityLocationId
      mehfilLocationId: $mehfilLocationId
    ) {
      _id
      isKarkun
    }
  }
`;

export default PROMOTE_KARKUN;
