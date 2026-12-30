import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddCorrespondenceGroupMemberMutation,
  AddCorrespondenceGroupMemberMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_GROUP_MEMBER: TypedDocumentNode<AddCorrespondenceGroupMemberMutation, AddCorrespondenceGroupMemberMutationVariables> = gql`
  mutation addCorrespondenceGroupMember($groupId: String!, $karkunId: String!) {
    addCorrespondenceGroupMember(groupId: $groupId, karkunId: $karkunId)
  }
`;

export default ADD_GROUP_MEMBER;
