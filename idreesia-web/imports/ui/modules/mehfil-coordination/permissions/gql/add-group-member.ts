import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  AddMehfilCoordinationGroupMemberMutation,
  AddMehfilCoordinationGroupMemberMutationVariables,
} from 'meteor/idreesia-common/types/client-operations';

const ADD_GROUP_MEMBER: TypedDocumentNode<AddMehfilCoordinationGroupMemberMutation, AddMehfilCoordinationGroupMemberMutationVariables> = gql`
  mutation addMehfilCoordinationGroupMember($groupId: String!, $karkunId: String!) {
    addMehfilCoordinationGroupMember(groupId: $groupId, karkunId: $karkunId)
  }
`;

export default ADD_GROUP_MEMBER;
