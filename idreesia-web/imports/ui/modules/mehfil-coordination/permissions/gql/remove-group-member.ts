import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  RemoveMehfilCoordinationGroupMemberMutation,
  RemoveMehfilCoordinationGroupMemberMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const REMOVE_GROUP_MEMBER: TypedDocumentNode<RemoveMehfilCoordinationGroupMemberMutation, RemoveMehfilCoordinationGroupMemberMutationVariables> = gql`
  mutation removeMehfilCoordinationGroupMember($groupId: String!, $userId: String!) {
    removeMehfilCoordinationGroupMember(groupId: $groupId, userId: $userId)
  }
`;

export default REMOVE_GROUP_MEMBER;
