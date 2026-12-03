import { useCallback, useEffect, useState } from 'react';
import type { ApolloClient } from '@apollo/client';
import { useApolloClient } from '@apollo/client/react';
import { Permissions } from 'meteor/idreesia-common/constants';

import { useCurrentUser } from '../../hooks';
import {
  MOBILE_PURCHASING_PAGED_INVOICES,
  MOBILE_PURCHASING_PAGED_ORDERS,
  MOBILE_PURCHASING_PAGED_REQUISITIONS,
} from './gql';
import { PurchasingPaths } from './paths';

/** One line of the Home tab's Purchasing section: documents waiting on this user. */
export interface PurchasingHomeItem {
  key: string;
  /** e.g. "3 Requisitions Pending Approval". */
  label: string;
  count: number;
  /** The Purchasing list, filtered to those documents. */
  path: string;
}

type FetchPolicy = 'network-only' | 'cache-only';

interface Context {
  client: ApolloClient;
  fetchPolicy: FetchPolicy;
  has: (...permissions: string[]) => boolean;
  karkunId?: string | null;
}

/**
 * A kind of document whose flow is stuck until this user acts on it.
 * Orders awaiting delivery are not here: they wait on the vendor.
 */
interface Entry {
  key: string;
  /** Whether the user is the one who has to act. */
  applies: (context: Context) => boolean;
  /** How many documents are waiting. */
  count: (context: Context) => Promise<number | null | undefined>;
  singular: string;
  plural: string;
  path: string;
}

const P = Permissions;
const PAGE = { pageIndex: 0, pageSize: 1 };

const countRequisitions = (
  { client, fetchPolicy }: Context,
  variables: { status: string; requestedBy?: string | null }
) =>
  client
    .query({ query: MOBILE_PURCHASING_PAGED_REQUISITIONS, variables: { ...variables, ...PAGE }, fetchPolicy })
    .then(result => result.data?.pagedPurchasingRequisitions?.totalResults);

const countOrders = ({ client, fetchPolicy }: Context, status: string) =>
  client
    .query({ query: MOBILE_PURCHASING_PAGED_ORDERS, variables: { status, ...PAGE }, fetchPolicy })
    .then(result => result.data?.pagedPurchasingOrders?.totalResults);

const countOverdueInvoices = ({ client, fetchPolicy }: Context) =>
  client
    .query({ query: MOBILE_PURCHASING_PAGED_INVOICES, variables: { overdue: true, ...PAGE }, fetchPolicy })
    .then(result => result.data?.pagedPurchasingInvoices?.totalResults);

const ENTRIES: Entry[] = [
  {
    key: 'requisition-approvals',
    applies: ({ has }) => has(P.PURCHASING_APPROVE_REQUISITIONS),
    count: context => countRequisitions(context, { status: 'submitted' }),
    singular: 'Requisition Pending Approval',
    plural: 'Requisitions Pending Approval',
    path: PurchasingPaths.requisitionsWithStatus('submitted'),
  },
  {
    key: 'order-approvals',
    applies: ({ has }) => has(P.PURCHASING_APPROVE_ORDERS),
    count: context => countOrders(context, 'pending-approval'),
    singular: 'Purchase Order Pending Approval',
    plural: 'Purchase Orders Pending Approval',
    path: PurchasingPaths.ordersWithStatus('pending-approval'),
  },
  {
    // The user's own requisitions that were never submitted.
    key: 'my-draft-requisitions',
    applies: ({ has, karkunId }) => has(P.PURCHASING_MANAGE_REQUISITIONS) && Boolean(karkunId),
    count: context => countRequisitions(context, { status: 'draft', requestedBy: context.karkunId }),
    singular: 'Draft Requisition to Submit',
    plural: 'Draft Requisitions to Submit',
    path: `${PurchasingPaths.requisitionsWithStatus('draft')}&mine=1`,
  },
  {
    // The user's own requisitions that came back: revise and resubmit, or cancel.
    key: 'my-rejected-requisitions',
    applies: ({ has, karkunId }) => has(P.PURCHASING_MANAGE_REQUISITIONS) && Boolean(karkunId),
    count: context => countRequisitions(context, { status: 'rejected', requestedBy: context.karkunId }),
    singular: 'Rejected Requisition to Revise',
    plural: 'Rejected Requisitions to Revise',
    path: `${PurchasingPaths.requisitionsWithStatus('rejected')}&mine=1`,
  },
  {
    // Approved, but no purchase order has been made from them yet.
    key: 'requisitions-to-order',
    applies: ({ has }) => has(P.PURCHASING_MANAGE_ORDERS),
    count: context => countRequisitions(context, { status: 'approved' }),
    singular: 'Approved Requisition to Order',
    plural: 'Approved Requisitions to Order',
    path: PurchasingPaths.requisitionsWithStatus('approved'),
  },
  {
    // New orders, and orders an approver sent back.
    key: 'draft-orders',
    applies: ({ has }) => has(P.PURCHASING_MANAGE_ORDERS),
    count: context => countOrders(context, 'draft'),
    singular: 'Draft Purchase Order to Submit',
    plural: 'Draft Purchase Orders to Submit',
    path: PurchasingPaths.ordersWithStatus('draft'),
  },
  {
    // Whoever pays; the list is on the Invoices screen, so they must be able to open it.
    key: 'overdue-invoices',
    applies: ({ has }) =>
      has(P.PURCHASING_MANAGE_PAYMENTS) && has(P.PURCHASING_VIEW_INVOICES, P.PURCHASING_MANAGE_INVOICES),
    count: countOverdueInvoices,
    singular: 'Overdue Invoice to Pay',
    plural: 'Overdue Invoices to Pay',
    path: PurchasingPaths.invoicesOverdue,
  },
];

/** The count, or 0 when it fails: one failing count mustn't hide the others. */
const countOf = async (request: Promise<number | null | undefined>) => {
  try {
    return (await request) ?? 0;
  } catch {
    return 0;
  }
};

const fetchItems = async (
  client: ApolloClient,
  granted: string[],
  karkunId: string | null | undefined,
  fetchPolicy: FetchPolicy
): Promise<PurchasingHomeItem[]> => {
  const context: Context = {
    client,
    fetchPolicy,
    karkunId,
    has: (...permissions) => permissions.some(permission => granted.includes(permission)),
  };
  const entries = ENTRIES.filter(entry => entry.applies(context));
  const counts = await Promise.all(entries.map(entry => countOf(entry.count(context))));

  return entries
    .map((entry, index) => ({
      key: entry.key,
      label: `${counts[index]} ${counts[index] === 1 ? entry.singular : entry.plural}`,
      count: counts[index],
      path: entry.path,
    }))
    .filter(item => item.count > 0);
};

/**
 * The Home tab's Purchasing section: one line per kind of document whose flow
 * is waiting on this user (an approval, a draft to submit, an invoice to pay…),
 * opening that Purchasing list filtered to them. Shown only to users who could
 * have something waiting, and only what their permissions cover is counted.
 */
export const usePurchasingHome = () => {
  const client = useApolloClient();
  const { user } = useCurrentUser();
  const [state, setState] = useState<{ loading: boolean; items: PurchasingHomeItem[] }>({
    loading: true,
    items: [],
  });

  const permissions = (user?.permissions ?? []).filter((permission): permission is string => permission != null);
  const permissionKey = permissions.join(',');
  const karkunId = user?.karkun?._id;
  const enabled = ENTRIES.some(entry =>
    entry.applies({
      client,
      fetchPolicy: 'cache-only',
      karkunId,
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
      const items = await fetchItems(client, granted, karkunId, 'network-only');
      setState({ loading: false, items });
    } catch {
      // Offline: what was loaded before, or nothing.
      const items = await fetchItems(client, granted, karkunId, 'cache-only').catch(() => []);
      setState({ loading: false, items });
    }
  }, [client, enabled, permissionKey, karkunId]);

  useEffect(() => {
    load();
  }, [load]);

  return { enabled, items: state.items, loading: state.loading, refresh: load };
};
