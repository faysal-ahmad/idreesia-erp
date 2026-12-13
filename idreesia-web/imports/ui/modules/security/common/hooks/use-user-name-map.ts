import gql from 'graphql-tag';
import type { TypedDocumentNode } from '@apollo/client';
import { useQuery } from '@apollo/client/react';
import type {
  SecurityUserNamesQuery,
  SecurityUserNamesQueryVariables,
} from 'meteor/idreesia-common/types/client-operations';

const SECURITY_USER_NAMES: TypedDocumentNode<
  SecurityUserNamesQuery,
  SecurityUserNamesQueryVariables
> = gql`
  query securityUserNames($ids: [String]) {
    userNames(ids: $ids)
  }
`;

/**
 * Display names for user ids (e.g. who issued a token), looked up in one
 * request. `userNames` answers in the order the ids were asked for.
 */
export function useUserNameMap(ids: (string | null | undefined)[]) {
  const uniqueIds = [...new Set(ids.filter((id): id is string => Boolean(id)))].sort();
  const { data } = useQuery(SECURITY_USER_NAMES, {
    variables: { ids: uniqueIds },
    skip: uniqueIds.length === 0,
  });

  const names = data?.userNames ?? [];
  const map: Record<string, string> = {};
  uniqueIds.forEach((id, index) => {
    if (names[index]) map[id] = names[index] as string;
  });
  return map;
}
