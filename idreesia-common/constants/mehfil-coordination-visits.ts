/*
 * Visits of the Mehfil Coordination module: trips to one or more cities and
 * mehfils, the notes taken at each, and the action items agreed there.
 */

export const VisitStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type VisitStatusValue = (typeof VisitStatus)[keyof typeof VisitStatus];
export const VISIT_STATUSES: VisitStatusValue[] = Object.values(VisitStatus);

/** Where a visit stands today: its status, with planned split by the dates. */
export const VisitPhase = {
  UPCOMING: 'upcoming',
  IN_PROGRESS: 'in-progress',
  TO_BE_COMPLETED: 'to-be-completed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type VisitPhaseValue = (typeof VisitPhase)[keyof typeof VisitPhase];
export const VISIT_PHASES: VisitPhaseValue[] = Object.values(VisitPhase);

export const VisitPhaseNames: Record<VisitPhaseValue, string> = {
  [VisitPhase.UPCOMING]: 'Upcoming',
  [VisitPhase.IN_PROGRESS]: 'In Progress',
  [VisitPhase.TO_BE_COMPLETED]: 'To Be Completed',
  [VisitPhase.COMPLETED]: 'Completed',
  [VisitPhase.CANCELLED]: 'Cancelled',
};

export const VisitLocationStatus = {
  PLANNED: 'planned',
  VISITED: 'visited',
  SKIPPED: 'skipped',
} as const;
export type VisitLocationStatusValue =
  (typeof VisitLocationStatus)[keyof typeof VisitLocationStatus];
export const VISIT_LOCATION_STATUSES: VisitLocationStatusValue[] =
  Object.values(VisitLocationStatus);

export const VisitLocationStatusNames: Record<VisitLocationStatusValue, string> = {
  [VisitLocationStatus.PLANNED]: 'Planned',
  [VisitLocationStatus.VISITED]: 'Visited',
  [VisitLocationStatus.SKIPPED]: 'Skipped',
};

export const VisitActionItemStatus = {
  OPEN: 'open',
  IN_PROGRESS: 'in-progress',
  DONE: 'done',
  CANCELLED: 'cancelled',
} as const;
export type VisitActionItemStatusValue =
  (typeof VisitActionItemStatus)[keyof typeof VisitActionItemStatus];
export const VISIT_ACTION_ITEM_STATUSES: VisitActionItemStatusValue[] =
  Object.values(VisitActionItemStatus);

export const VisitActionItemStatusNames: Record<VisitActionItemStatusValue, string> = {
  [VisitActionItemStatus.OPEN]: 'Open',
  [VisitActionItemStatus.IN_PROGRESS]: 'In Progress',
  [VisitActionItemStatus.DONE]: 'Done',
  [VisitActionItemStatus.CANCELLED]: 'Cancelled',
};

/** Action items still to be finished. */
export const OPEN_VISIT_ACTION_ITEM_STATUSES: VisitActionItemStatusValue[] = [
  VisitActionItemStatus.OPEN,
  VisitActionItemStatus.IN_PROGRESS,
];

export const VISIT_MAX_TEXT_LENGTH = 10000;
export const VISIT_MAX_NOTES_LENGTH = 500000;
