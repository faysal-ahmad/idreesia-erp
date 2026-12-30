import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import type {
  MobileMyDiscussionUnreadCountsQuery,
  MobileMyDiscussionUnreadCountsQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

// Unread discussion messages per committee; only committees with any are
// returned.
export const MOBILE_MY_DISCUSSION_UNREAD_COUNTS: TypedDocumentNode<
  MobileMyDiscussionUnreadCountsQuery,
  MobileMyDiscussionUnreadCountsQueryVariables
> = gql`
  query mobileMyDiscussionUnreadCounts {
    myDiscussionUnreadCounts {
      committeeId
      unreadCount
    }
  }
`;
