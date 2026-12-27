import { useQuery } from '@apollo/client/react';

import type { CorrespondenceInboxesQuery } from 'meteor/idreesia-common/types/client-operations';

import { CORRESPONDENCE_INBOXES } from './gql';
import useCorrespondenceAccess from './use-correspondence-access';

export type Inbox = NonNullable<CorrespondenceInboxesQuery['correspondenceInboxes']>[number];

const NONE: Inbox[] = [];

/** The inboxes, for someone who may read conversations; none for anyone else. */
const useInboxes = () => {
  const { canViewConversations } = useCorrespondenceAccess();
  const { data, loading } = useQuery(CORRESPONDENCE_INBOXES, { skip: !canViewConversations });
  return { inboxes: data?.correspondenceInboxes ?? NONE, loading: loading && !data };
};

export default useInboxes;
