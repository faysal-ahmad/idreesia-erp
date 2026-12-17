import { EntityType } from 'meteor/idreesia-common/constants/audit';
import {
  VISIT_MAX_TEXT_LENGTH,
  VisitPhase,
  VisitStatus,
  type VisitPhaseValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  MehfilCoordinationVisits as Visits,
  type VisitDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { createAuditLog } from '../common/audit-logs';
import { isCalendarDate } from '../hr-common/duty-planning-dates';
import { mehfilCoordinationError } from './errors';
import { cleanText, type ActingUser } from './internal';

/* What the visit, visit location and visit action item functions share. */

export const visitChangedConflict = (what: string) =>
  mehfilCoordinationError(
    'CONFLICT',
    `${what} was changed by someone else. Reload and try again.`
  );

type VisitEntity =
  | typeof EntityType.MEHFIL_COORDINATION_VISIT
  | typeof EntityType.MEHFIL_COORDINATION_VISIT_LOCATION
  | typeof EntityType.MEHFIL_COORDINATION_VISIT_ACTION_ITEM;

export const auditVisitChange = (
  entityType: VisitEntity,
  entityId: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

export const createdStamps = (user: ActingUser) => {
  const date = new Date();
  return { createdAt: date, createdBy: user._id, updatedAt: date, updatedBy: user._id };
};

export const updatedStamps = (user: ActingUser) => ({
  updatedAt: new Date(),
  updatedBy: user._id,
});

/** An update that sets the given fields and removes the empty ones. */
export function visitFieldsUpdate(values: Record<string, unknown>) {
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, ''> = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value === null || value === undefined) $unset[key] = '';
    else $set[key] = value;
  });
  return { $set, ...(Object.keys($unset).length ? { $unset } : {}) };
}

/** Optional multi-line text: trimmed, blank is none, bounded. */
export function cleanLongText(
  value: string | null | undefined,
  what: string,
  maxLength = VISIT_MAX_TEXT_LENGTH
) {
  const text = cleanText(value);
  if (text && text.length > maxLength) {
    throw mehfilCoordinationError('BAD_USER_INPUT', `${what} is too long.`);
  }
  return text;
}

export function requireCalendarDate(value: string | null | undefined, what: string): string {
  if (!isCalendarDate(value)) {
    throw mehfilCoordinationError('BAD_USER_INPUT', `Please enter the ${what}.`);
  }
  return value;
}

export async function requireVisit(visitId: string): Promise<VisitDocument> {
  const visit = await Visits.findOneAsync({ _id: { $eq: visitId } });
  if (!visit) throw mehfilCoordinationError('NOT_FOUND', 'Visit not found.');
  return visit;
}

/** A visit whose plan (dates, travellers, locations) may still change. */
export async function requirePlannedVisit(visitId: string) {
  const visit = await requireVisit(visitId);
  if (visit.status !== VisitStatus.PLANNED) {
    throw mehfilCoordinationError('CONFLICT', `This visit is ${visit.status}. Reopen it to change it.`);
  }
  return visit;
}

/** A visit whose notes and action items may change: any but a cancelled one. */
export async function requireRecordableVisit(visitId: string) {
  const visit = await requireVisit(visitId);
  if (visit.status === VisitStatus.CANCELLED) {
    throw mehfilCoordinationError('CONFLICT', 'This visit is cancelled. Reopen it to change it.');
  }
  return visit;
}

/**
 * Marks the visit as changed by a write to one of its locations or action
 * items. Besides the timestamps, this makes concurrent transactions on the
 * same visit conflict (and retry), so e.g. a visit can't be completed or
 * deleted while a location is being added to it.
 */
export const touchVisit = (visitId: string, user: ActingUser) =>
  Visits.updateAsync({ _id: { $eq: visitId } }, { $set: updatedStamps(user) });

/**
 * Checks the people are current karkuns. Those in `existingIds` are already
 * on the record and may have left since.
 */
export async function requireVisitKarkuns(personIds: string[], existingIds: string[] = []) {
  const toCheck = [...new Set(personIds)].filter(id => !existingIds.includes(id));
  if (!toCheck.length) return;
  const found = await People.find(
    { _id: { $in: toCheck }, isKarkun: true, deletedAt: { $exists: false } },
    { fields: { _id: 1 } }
  ).countAsync();
  if (found !== toCheck.length) {
    throw mehfilCoordinationError('NOT_FOUND', 'Karkun not found.');
  }
}

/** The location and, for a city, its mehfils. */
export async function locationWithDescendants(locationId: string): Promise<string[]> {
  const below = await OrgLocations.find(
    { allParentIds: { $eq: locationId } },
    { fields: { _id: 1 } }
  ).fetchAsync();
  return [locationId, ...below.map(location => location._id as string)];
}

export function visitPhaseOf(
  visit: Pick<VisitDocument, 'status' | 'startDate' | 'endDate'>,
  today: string
): VisitPhaseValue {
  if (visit.status === VisitStatus.COMPLETED) return VisitPhase.COMPLETED;
  if (visit.status === VisitStatus.CANCELLED) return VisitPhase.CANCELLED;
  if (visit.startDate > today) return VisitPhase.UPCOMING;
  return visit.endDate < today ? VisitPhase.TO_BE_COMPLETED : VisitPhase.IN_PROGRESS;
}

export function pageOf(filter: {
  pageIndex?: string | number | null;
  pageSize?: string | number | null;
}) {
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  return { skip: pageIndex * pageSize, limit: pageSize };
}
