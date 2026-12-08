import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  SetMehfilCoordinationKarkunProfileImageMutation,
  SetMehfilCoordinationKarkunProfileImageMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SET_KARKUN_PROFILE_IMAGE: TypedDocumentNode<
  SetMehfilCoordinationKarkunProfileImageMutation,
  SetMehfilCoordinationKarkunProfileImageMutationVariables
> = gql`
  mutation setMehfilCoordinationKarkunProfileImage($_id: String!, $imageData: String!) {
    setMehfilCoordinationKarkunProfileImage(_id: $_id, imageData: $imageData) {
      _id
      sharedData {
        imageUrl
        imageThumbnailUrl
      }
    }
  }
`;

export default SET_KARKUN_PROFILE_IMAGE;
