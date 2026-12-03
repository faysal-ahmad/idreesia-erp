import { RECEIVABLE_ORDER_STATUSES } from '../purchasing/format';

/** Requisitions still on their way to the store: submitted, approved or ordered. */
export const OPEN = 'open';
const OPEN_REQUISITION_STATUSES = ['submitted', 'approved', 'ordered'];
export const STORE_REQUISITION_FILTERS = [
  OPEN,
  'draft',
  'submitted',
  'approved',
  'rejected',
  'ordered',
  'closed',
  'cancelled',
];

/** The status variables for a requisitions filter value (OPEN stands for several). */
export const requisitionStatusVariables = (filter?: string) =>
  filter === OPEN ? { statuses: OPEN_REQUISITION_STATUSES } : { status: filter };

/** Orders goods can still be received against. */
export const AWAITING_DELIVERY = 'awaiting-delivery';
/** The orders a store sees: never a draft or one awaiting approval. */
const STORE_ORDER_STATUSES = ['approved', 'sent', 'partially-received', 'received', 'closed'];
export const STORE_ORDER_FILTERS = [AWAITING_DELIVERY, ...STORE_ORDER_STATUSES];

/** The statuses variable for an orders filter value (none: every order the store sees). */
export const orderStatusesVariable = (filter?: string) => {
  if (filter === AWAITING_DELIVERY) return RECEIVABLE_ORDER_STATUSES;
  return filter ? [filter] : undefined;
};
