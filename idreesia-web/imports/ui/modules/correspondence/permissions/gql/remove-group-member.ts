import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveCorrespondenceGroupMemberMutation,
  RemoveCorrespondenceGroupMemberMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_GROUP_MEMBER: TypedDocumentNode<RemoveCorrespondenceGroupMemberMutation, RemoveCorrespondenceGroupMemberMutationVariables> = gql`
  mutation removeCorrespondenceGroupMember($groupId: String!, $userId: String!) {
    removeCorrespondenceGroupMember(groupId: $groupId, userId: $userId)
  }
`;

export default REMOVE_GROUP_MEMBER;
