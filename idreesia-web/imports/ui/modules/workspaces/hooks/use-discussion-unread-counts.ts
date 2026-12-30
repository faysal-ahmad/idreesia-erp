import { useMemo } from 'react';
import { useQuery } from '@apollo/client/react';

import { DISCUSSION_UNREAD_POLL_MS } from 'meteor/idreesia-common/constants/discussions';

import { MY_DISCUSSION_UNREAD_COUNTS } from '../discussions/gql';

/** Unread discussion messages of the logged-in user, by committee id. */
export const useDiscussionUnreadCounts = () => {
  const { data } = useQuery(MY_DISCUSSION_UNREAD_COUNTS, {
    fetchPolicy: 'cache-and-network',
    pollInterval: DISCUSSION_UNREAD_POLL_MS,
    skipPollAttempt: () => document.hidden,
  });

  return useMemo(() => {
    const byCommittee = new Map<string, number>();
    (data?.myDiscussionUnreadCounts ?? []).forEach(row => {
      if (row?.committeeId && row.unreadCount) {
        byCommittee.set(row.committeeId, row.unreadCount);
      }
    });
    return byCommittee;
  }, [data]);
};
