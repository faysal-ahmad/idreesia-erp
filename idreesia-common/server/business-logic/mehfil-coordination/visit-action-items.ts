import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  OPEN_VISIT_ACTION_ITEM_STATUSES,
  VISIT_ACTION_ITEM_STATUSES,
  VisitActionItemStatus,
  type VisitActionItemStatusValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  MehfilCoordinationVisitActionItems as ActionItems,
  type VisitActionItemDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { mehfilCoordinationError } from './errors';
import { cleanText, requireText, type ActingUser } from './internal';
import {
  auditVisitChange,
  cleanLongText,
  createdStamps,
  locationWithDescendants,
  pageOf,
  requireCalendarDate,
  requireRecordableVisit,
  requireVisitKarkuns,
  touchVisit,
  updatedStamps,
  visitFieldsUpdate,
} from './visit-internal';
import { requireVisitLocation } from './visit-locations';

/*
 * Action items agreed at a location on a visit. They can be added and changed
 * during the visit and after it is completed, but not on a cancelled one.
 */

const ENTITY = EntityType.MEHFIL_COORDINATION_VISIT_ACTION_ITEM;

export interface VisitActionItemValues {
  title: string;
  description?: string | null;
  assigneeId?: string | null;
  dueDate?: string | null;
}

async function cleanActionItem(values: VisitActionItemValues, existing?: VisitActionItemDocument) {
  const assigneeId = cleanText(values.assigneeId);
  if (assigneeId) {
    await requireVisitKarkuns([assigneeId], existing?.assigneeId ? [existing.assigneeId] : []);
  }
  return {
    title: requireText(values.title, 'Title'),
    description: cleanLongText(values.description, 'The description'),
    assigneeId,
    dueDate: values.dueDate ? requireCalendarDate(values.dueDate, 'due date') : undefined,
  };
}

/** An action item that may be changed. */
async function requireActionItem(actionItemId: string) {
  const item = await ActionItems.findOneAsync({ _id: { $eq: actionItemId } });
  if (!item) throw mehfilCoordinationError('NOT_FOUND', 'Action item not found.');
  await requireRecordableVisit(item.visitId);
  return item;
}

async function saveActionItem(
  item: VisitActionItemDocument,
  fields: Record<string, unknown>,
  user: ActingUser
) {
  const { $set, $unset } = visitFieldsUpdate(fields);
  await ActionItems.updateAsync(
    { _id: { $eq: item._id } },
    { $set: { ...$set, ...updatedStamps(user) }, ...($unset ? { $unset } : {}) }
  );
  await touchVisit(item.visitId, user);
  await auditVisitChange(ENTITY, item._id, OperationType.UPDATE, user, fields);
  return ActionItems.findOneAsync(item._id);
}

export async function createVisitActionItem(
  visitLocationId: string,
  values: VisitActionItemValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const { visitId, locationId } = await requireVisitLocation(visitLocationId);
    await requireRecordableVisit(visitId);
    const { $set } = visitFieldsUpdate(await cleanActionItem(values));
    const _id = await ActionItems.insertAsync({
      ...($set as unknown as VisitActionItemDocument),
      visitId,
      visitLocationId,
      locationId,
      status: VisitActionItemStatus.OPEN,
      ...createdStamps(user),
    });
    await touchVisit(visitId, user);
    await auditVisitChange(ENTITY, _id, OperationType.CREATE, user, {
      visitId,
      visitLocationId,
      ...$set,
    });
    return ActionItems.findOneAsync(_id);
  });
}

export async function updateVisitActionItem(
  actionItemId: string,
  values: VisitActionItemValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const item = await requireActionItem(actionItemId);
    return saveActionItem(item, await cleanActionItem(values, item), user);
  });
}

export async function setVisitActionItemStatus(
  actionItemId: string,
  status: string,
  user: ActingUser
) {
  if (!VISIT_ACTION_ITEM_STATUSES.includes(status as VisitActionItemStatusValue)) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'That is not an action item status.');
  }
  return runInTransaction(async () => {
    const item = await requireActionItem(actionItemId);
    if (item.status === status) return item;
    const done = status === VisitActionItemStatus.DONE;
    return saveActionItem(
      item,
      {
        status,
        completedAt: done ? new Date() : null,
        completedBy: done ? user._id : null,
      },
      user
    );
  });
}

export async function deleteVisitActionItem(actionItemId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const item = await requireActionItem(actionItemId);
    await ActionItems.removeAsync({ _id: { $eq: actionItemId } });
    await touchVisit(item.visitId, user);
    await auditVisitChange(ENTITY, actionItemId, OperationType.DELETE, user, {
      visitId: item.visitId,
      title: item.title,
    });
    return true;
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export interface VisitActionItemFilter {
  statuses?: string[] | null;
  assigneeId?: string | null;
  /** Items of this location or, for a city, any of its mehfils. */
  locationId?: string | null;
  /** Only open items past their due date. */
  overdue?: boolean | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

export const isVisitActionItemOverdue = (
  item: Pick<VisitActionItemDocument, 'status' | 'dueDate'>
) =>
  !!item.dueDate &&
  item.dueDate < todayInKarachi() &&
  OPEN_VISIT_ACTION_ITEM_STATUSES.includes(item.status as VisitActionItemStatusValue);

/** A page of the action items of every visit, the earliest due first and undated ones last. */
export async function searchVisitActionItems(filter: VisitActionItemFilter = {}) {
  const and: Record<string, unknown>[] = [];
  if (filter.statuses?.length) and.push({ status: { $in: filter.statuses } });
  if (filter.assigneeId) and.push({ assigneeId: { $eq: filter.assigneeId } });
  if (filter.locationId) {
    and.push({ locationId: { $in: await locationWithDescendants(filter.locationId) } });
  }
  if (filter.overdue) {
    and.push({
      status: { $in: OPEN_VISIT_ACTION_ITEM_STATUSES },
      dueDate: { $lt: todayInKarachi() },
    });
  }
  const selector = and.length ? { $and: and } : {};
  const { skip, limit } = pageOf(filter);
  const [data, totalResults] = await Promise.all([
    ActionItems.aggregate<VisitActionItemDocument>([
      { $match: selector },
      { $addFields: { sortDate: { $ifNull: ['$dueDate', '9999-12-31'] } } },
      { $sort: { sortDate: 1, createdAt: 1, _id: 1 } },
      { $skip: skip },
      { $limit: limit },
      { $project: { sortDate: 0 } },
    ]),
    ActionItems.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}
