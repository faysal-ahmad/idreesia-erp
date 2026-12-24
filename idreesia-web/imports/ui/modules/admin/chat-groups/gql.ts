import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  ChatGroupsUsageQuery,
  ChatGroupsUsageQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

export const CHAT_GROUPS_USAGE: TypedDocumentNode<
  ChatGroupsUsageQuery,
  ChatGroupsUsageQueryVariables
> = gql`
  query chatGroupsUsage {
    chatGroupsUsage {
      chatGroupId
      name
      status
      archived
      committeeId
      committeeName
      locationName
      memberCount
      createdAt
      fileBytes
    }
  }
`;
