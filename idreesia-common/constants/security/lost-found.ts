/*
 * The lost & found register. A lost report can be matched to a found item;
 * the item is then returned to its owner, or a found item nobody claims is
 * disposed of. A lost child is an incident, not an entry here.
 */

export const SecurityLostFoundKind = {
  LOST: 'lost',
  FOUND: 'found',
} as const;
export type SecurityLostFoundKindValue =
  (typeof SecurityLostFoundKind)[keyof typeof SecurityLostFoundKind];
export const SECURITY_LOST_FOUND_KINDS = Object.values(SecurityLostFoundKind);
export const SecurityLostFoundKindNames: Record<SecurityLostFoundKindValue, string> = {
  lost: 'Lost',
  found: 'Found',
};
export const SecurityLostFoundKindColors: Record<SecurityLostFoundKindValue, string> = {
  lost: 'volcano',
  found: 'geekblue',
};

/**
 * open → matched (paired with an item of the other kind) → returned. A
 * match can be undone. An open item can also be returned straight away, or
 * disposed of (a found item nobody claimed, a lost report no longer pursued).
 */
export const SecurityLostFoundStatus = {
  OPEN: 'open',
  MATCHED: 'matched',
  RETURNED: 'returned',
  DISPOSED: 'disposed',
} as const;
export type SecurityLostFoundStatusValue =
  (typeof SecurityLostFoundStatus)[keyof typeof SecurityLostFoundStatus];
export const SECURITY_LOST_FOUND_STATUSES = Object.values(SecurityLostFoundStatus);
export const SecurityLostFoundStatusNames: Record<SecurityLostFoundStatusValue, string> = {
  open: 'Open',
  matched: 'Matched',
  returned: 'Returned',
  disposed: 'Disposed / closed',
};
export const SecurityLostFoundStatusColors: Record<SecurityLostFoundStatusValue, string> = {
  open: 'blue',
  matched: 'purple',
  returned: 'green',
  disposed: 'default',
};
