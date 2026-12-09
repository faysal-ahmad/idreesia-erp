import { useCallback, useEffect, useState } from 'react';
import type { ApolloClient } from '@apollo/client';
import { useApolloClient } from '@apollo/client/react';
import { Permissions } from 'meteor/idreesia-common/constants';

import { useCurrentUser } from '../../hooks';
import { documentCategoryLabel } from './format';
import {
  MOBILE_HR_PAGED_BONUS_RUNS,
  MOBILE_HR_PAGED_LEAVE_REQUESTS,
  MOBILE_HR_PAGED_LOANS,
  MOBILE_HR_PAGED_WRITE_OFFS,
  MOBILE_HR_PENDING_DOCUMENT_COUNTS,
} from './gql';
import { HrApprovalTabs, HrEmployeesPaths } from './paths';

/** One line of the Home tab's HR - Employees section: records waiting on this user. */
export interface HrHomeItem {
  key: string;
  /** e.g. "3 Leave Requests Pending Approval". */
  label: string;
  count: number;
  /** The Approvals tab, narrowed to those records. */
  path: string;
}

type FetchPolicy = 'network-only' | 'cache-only';

interface Context {
  client: ApolloClient;
  fetchPolicy: FetchPolicy;
  has: (...permissions: string[]) => boolean;
}

/** A kind of HR record waiting for this user's approval. */
interface Entry {
  key: string;
  /** Whether the user is the one who decides. */
  applies: (context: Context) => boolean;
  /** Its lines: one, or one per category. */
  items: (context: Context) => Promise<HrHomeItem[]>;
}

const P = Permissions;
const PAGE = { pageIndex: '0', pageSize: '1' };

const plural = (count: number, singular: string, many: string) =>
  `${count} ${count === 1 ? singular : many} Pending Approval`;

/** One line from a paged list's total, or none when nothing waits. */
const countLine =
  (
    key: string,
    singular: string,
    many: string,
    path: string,
    count: (context: Context) => Promise<number | null | undefined>
  ) =>
  async (context: Context): Promise<HrHomeItem[]> => {
    const total = (await count(context)) ?? 0;
    return total > 0 ? [{ key, label: plural(total, singular, many), count: total, path }] : [];
  };

const ENTRIES: Entry[] = [
  {
    key: 'leave',
    applies: ({ has }) => has(P.HR_APPROVE_LEAVES),
    items: countLine(
      'leave',
      'Leave Request',
      'Leave Requests',
      HrEmployeesPaths.approvalsTab(HrApprovalTabs.leave),
      ({ client, fetchPolicy }) =>
        client
          .query({ query: MOBILE_HR_PAGED_LEAVE_REQUESTS, variables: { statuses: ['submitted'], ...PAGE }, fetchPolicy })
          .then(result => result.data?.pagedLeaveRequests?.totalResults)
    ),
  },
  {
    key: 'loans',
    applies: ({ has }) => has(P.HR_APPROVE_LOANS),
    items: countLine(
      'loans',
      'Loan',
      'Loans',
      HrEmployeesPaths.approvalsTab(HrApprovalTabs.loans),
      ({ client, fetchPolicy }) =>
        client
          .query({ query: MOBILE_HR_PAGED_LOANS, variables: { statuses: ['requested'], ...PAGE }, fetchPolicy })
          .then(result => result.data?.pagedHrLoans?.totalResults)
    ),
  },
  {
    key: 'write-offs',
    applies: ({ has }) => has(P.HR_APPROVE_LOAN_WRITE_OFFS),
    items: countLine(
      'write-offs',
      'Loan Write-off',
      'Loan Write-offs',
      HrEmployeesPaths.approvalsTab(HrApprovalTabs.writeOffs),
      ({ client, fetchPolicy }) =>
        client
          .query({ query: MOBILE_HR_PAGED_WRITE_OFFS, variables: { statuses: ['requested'], ...PAGE }, fetchPolicy })
          .then(result => result.data?.pagedHrLoanWriteOffs?.totalResults)
    ),
  },
  {
    key: 'bonuses',
    applies: ({ has }) => has(P.HR_APPROVE_BONUSES),
    items: countLine(
      'bonuses',
      'Bonus Run',
      'Bonus Runs',
      HrEmployeesPaths.approvalsTab(HrApprovalTabs.bonuses),
      ({ client, fetchPolicy }) =>
        client
          .query({ query: MOBILE_HR_PAGED_BONUS_RUNS, variables: { statuses: ['submitted'], ...PAGE }, fetchPolicy })
          .then(result => result.data?.pagedBonusRuns?.totalResults)
    ),
  },
  {
    // One line per document category with revisions waiting.
    key: 'documents',
    applies: ({ has }) => has(P.HR_APPROVE_DOCUMENTS),
    items: async ({ client, fetchPolicy }) => {
      const result = await client.query({ query: MOBILE_HR_PENDING_DOCUMENT_COUNTS, fetchPolicy });
      return (result.data?.hrDocumentRevisionsPendingCounts ?? [])
        .filter(row => row?.category && (row.count ?? 0) > 0)
        .map(row => {
          const category = row!.category as string;
          const count = row!.count as number;
          const name = documentCategoryLabel(category);
          return {
            key: `documents-${category}`,
            label: plural(count, `${name} Document`, `${name} Documents`),
            count,
            path: HrEmployeesPaths.approvalsDocuments(category),
          };
        });
    },
  },
];

/** The entry's lines, or none when they fail: one failing count mustn't hide the others. */
const itemsOf = async (request: Promise<HrHomeItem[]>) => {
  try {
    return await request;
  } catch {
    return [];
  }
};

const fetchItems = async (client: ApolloClient, granted: string[], fetchPolicy: FetchPolicy) => {
  const context: Context = {
    client,
    fetchPolicy,
    has: (...permissions) => permissions.some(permission => granted.includes(permission)),
  };
  const entries = ENTRIES.filter(entry => entry.applies(context));
  return (await Promise.all(entries.map(entry => itemsOf(entry.items(context))))).flat();
};

/**
 * The Home tab's HR - Employees section: one line per kind of record waiting
 * for this user's approval (documents: one per category), opening that
 * Approvals tab. Shown only to people who approve something in HR.
 */
export const useHrEmployeesHome = () => {
  const client = useApolloClient();
  const { user } = useCurrentUser();
  const [state, setState] = useState<{ loading: boolean; items: HrHomeItem[] }>({ loading: true, items: [] });

  const permissions = (user?.permissions ?? []).filter((permission): permission is string => permission != null);
  const permissionKey = permissions.join(',');
  const enabled = ENTRIES.some(entry =>
    entry.applies({
      client,
      fetchPolicy: 'cache-only',
      has: (...wanted) => wanted.some(permission => permissions.includes(permission)),
    })
  );

  const load = useCallback(async () => {
    if (!enabled) {
      setState({ loading: false, items: [] });
      return;
    }
    const granted = permissionKey ? permissionKey.split(',') : [];
    try {
      setState({ loading: false, items: await fetchItems(client, granted, 'network-only') });
    } catch {
      // Offline: what was loaded before, or nothing.
      const items = await fetchItems(client, granted, 'cache-only').catch(() => []);
      setState({ loading: false, items });
    }
  }, [client, enabled, permissionKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { enabled, items: state.items, loading: state.loading, refresh: load };
};
