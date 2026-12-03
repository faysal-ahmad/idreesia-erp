import { useQuery } from '@apollo/client/react';

import { MOBILE_CURRENT_USER } from '../gql';
import { useAuthState } from './use-auth-state';

export const useCurrentUser = () => {
  const { userId } = useAuthState();
  // Logout clears the Apollo store, so the next sign-in always fetches afresh.
  const { data, loading, error, refetch } = useQuery(MOBILE_CURRENT_USER, {
    skip: !userId,
  });

  return {
    user: data?.currentUser ?? null,
    /** The stores the user can work in, each with the store permissions held on it. */
    stores: data?.allAccessiblePhysicalStores ?? [],
    userLoading: loading,
    userError: error,
    /** Resolves when the refetch finishes; for pull-to-refresh. */
    refreshUser: () => refetch(),
    refetchUser: () => {
      refetch().catch(() => undefined);
    },
  };
};
