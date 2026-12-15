import { endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  SECURITY_LOST_FOUND_KINDS,
  SecurityLostFoundKind as Kind,
  SecurityLostFoundStatus as Status,
} from 'meteor/idreesia-common/constants/security';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  SecurityAreas,
  SecurityEvents,
  SecurityLostFoundItems as Items,
  type SecurityLostFoundItemDocument as ItemDocument,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import {
  cleanText,
  parseSecurityDate,
  requireSecurityDate,
  setAndUnset,
  type ActingUser,
  type DateInput,
} from './internal';
import { nextSecurityNumber } from './security-numbering';

/*
 * The lost & found register. A lost report and a found item are both
 * entries, numbered SEC-LF-YYYY-0001.
 *
 * open → matched (paired with an open entry of the other kind; both move
 * together, and the match can be undone) → returned (to the owner; a matched
 * pair is returned together). An open entry can be returned on its own, or
 * disposed of with a note: a found item nobody claimed, a lost report no
 * longer pursued. Returned and disposed entries can't change.
 */

// A time a little ahead of now still counts as now (clocks differ).
const CLOCK_SLACK_MS = 5 * 60 * 1000;

const conflict = () =>
  securityError('CONFLICT', 'This item was changed by someone else. Reload and try again.');

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.SECURITY_LOST_FOUND_ITEM,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

async function requireItem(_id: string) {
  const item = await Items.findOneAsync({ _id: { $eq: _id } });
  if (!item) throw securityError('NOT_FOUND', 'That item was not found.');
  return item;
}

const isFinished = (item: ItemDocument) =>
  item.status === Status.RETURNED || item.status === Status.DISPOSED;

function assertNotFinished(item: ItemDocument) {
  if (isFinished(item)) {
    throw securityError('CONFLICT', `${item.itemNo} is ${item.status} and can no longer be changed.`);
  }
}

/**
 * Moves an item (and the item it is matched with, when `pair` is given) out
 * of the statuses given, only if nobody changed it since it was read.
 */
async function moveItem(
  item: ItemDocument,
  from: string[],
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>,
  unset: Record<string, ''> = {}
) {
  const changed = await Items.updateAsync(
    { _id: { $eq: item._id }, version: { $eq: item.version }, status: { $in: from } },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw conflict();
  await audit(item._id, OperationType.UPDATE, user, auditValues);
}

// ---------------------------------------------------------------------------
// Recording and changing entries
// ---------------------------------------------------------------------------

export interface SecurityLostFoundItemValues {
  description: string;
  occurredAt: DateInput;
  eventId?: string | null;
  areaId?: string | null;
  locationText?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactCnic?: string | null;
  storedAt?: string | null;
}

async function cleanItem(values: SecurityLostFoundItemValues, existing?: ItemDocument) {
  const description = cleanText(values.description);
  if (!description) throw securityError('BAD_USER_INPUT', 'Please describe the item.');
  const occurredAt = requireSecurityDate(values.occurredAt, 'time it was lost or found');
  if (occurredAt.getTime() > Date.now() + CLOCK_SLACK_MS) {
    throw securityError('BAD_USER_INPUT', 'The time it was lost or found can not be in the future.');
  }
  const eventId = cleanText(values.eventId) ?? null;
  if (eventId && !(await SecurityEvents.findOneAsync({ _id: { $eq: eventId } }))) {
    throw securityError('NOT_FOUND', 'That event was not found.');
  }
  const areaId = cleanText(values.areaId) ?? null;
  if (areaId) {
    const area = await SecurityAreas.findOneAsync({ _id: { $eq: areaId } });
    // An inactive area can stay on the items that already have it.
    if (!area || (!area.isActive && existing?.areaId !== areaId)) {
      throw securityError('NOT_FOUND', 'That area was not found.');
    }
  }
  return {
    description,
    occurredAt,
    eventId,
    areaId,
    locationText: cleanText(values.locationText) ?? null,
    contactName: cleanText(values.contactName) ?? null,
    contactPhone: cleanText(values.contactPhone) ?? null,
    contactCnic: cleanText(values.contactCnic) ?? null,
    storedAt: cleanText(values.storedAt) ?? null,
  };
}

/** Records a lost report or a found item. */
export async function createSecurityLostFoundItem(
  kind: string,
  values: SecurityLostFoundItemValues,
  user: ActingUser
) {
  if (!(SECURITY_LOST_FOUND_KINDS as string[]).includes(kind)) {
    throw securityError('BAD_USER_INPUT', 'Please choose whether the item was lost or found.');
  }
  const clean = await cleanItem(values);
  return runInTransaction(async () => {
    const date = new Date();
    const { $set } = setAndUnset(clean);
    const itemNo = await nextSecurityNumber('SEC-LF', clean.occurredAt);
    const _id = await Items.insertAsync({
      ...($set as unknown as ItemDocument),
      itemNo,
      kind,
      reportedAt: date,
      reportedBy: user._id,
      status: Status.OPEN,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(_id, OperationType.CREATE, user, { itemNo, kind, ...$set });
    return Items.findOneAsync(_id);
  });
}

/** Changes an item's details until it is returned or disposed of. */
export async function updateSecurityLostFoundItem(
  _id: string,
  version: number,
  values: SecurityLostFoundItemValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const item = await requireItem(_id);
    assertNotFinished(item);
    if (item.version !== version) throw conflict();
    const clean = await cleanItem(values, item);
    const { $set, $unset } = setAndUnset(clean);
    await moveItem(item, [Status.OPEN, Status.MATCHED], $set, user, $set, $unset);
    return Items.findOneAsync(_id);
  });
}

/** Pairs an open lost report with an open found item; both become matched. */
export async function matchSecurityLostFoundItems(
  _id: string,
  otherId: string,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const item = await requireItem(_id);
    const other = await requireItem(otherId);
    if (item.kind === other.kind) {
      throw securityError('BAD_USER_INPUT', 'A lost item can only be matched with a found one.');
    }
    if (item.status !== Status.OPEN || other.status !== Status.OPEN) {
      throw securityError('CONFLICT', 'Only open items can be matched.');
    }
    const date = new Date();
    const fields = (matchedItemId: string) => ({
      status: Status.MATCHED,
      matchedItemId,
      matchedAt: date,
      matchedBy: user._id,
    });
    await moveItem(item, [Status.OPEN], fields(other._id), user, {
      status: Status.MATCHED,
      matchedItemId: other._id,
    });
    await moveItem(other, [Status.OPEN], fields(item._id), user, {
      status: Status.MATCHED,
      matchedItemId: item._id,
    });
    return Items.findOneAsync(_id);
  });
}

/** Undoes a match; both items are open again. */
export async function unmatchSecurityLostFoundItem(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const item = await requireItem(_id);
    if (item.status !== Status.MATCHED || !item.matchedItemId) {
      throw securityError('CONFLICT', 'This item is not matched.');
    }
    const other = await requireItem(item.matchedItemId);
    const unset = { matchedItemId: '', matchedAt: '', matchedBy: '' } as Record<string, ''>;
    await moveItem(item, [Status.MATCHED], { status: Status.OPEN }, user, { status: Status.OPEN }, unset);
    await moveItem(other, [Status.MATCHED], { status: Status.OPEN }, user, { status: Status.OPEN }, unset);
    return Items.findOneAsync(_id);
  });
}

export interface SecurityLostFoundReturnValues {
  returnedToName: string;
  returnedToCnic?: string | null;
  returnedToPhone?: string | null;
  returnNote?: string | null;
  returnedAt?: DateInput;
}

/**
 * Hands the item back to its owner. A matched pair is returned together,
 * with the same details.
 */
export async function returnSecurityLostFoundItem(
  _id: string,
  values: SecurityLostFoundReturnValues,
  user: ActingUser
) {
  const returnedToName = cleanText(values.returnedToName);
  if (!returnedToName) {
    throw securityError('BAD_USER_INPUT', 'Please enter who the item was returned to.');
  }
  const returnedAt = parseSecurityDate(values.returnedAt) ?? new Date();
  if (returnedAt.getTime() > Date.now() + CLOCK_SLACK_MS) {
    throw securityError('BAD_USER_INPUT', 'The time it was returned can not be in the future.');
  }
  const { $set } = setAndUnset({
    status: Status.RETURNED,
    returnedToName,
    returnedToCnic: cleanText(values.returnedToCnic) ?? null,
    returnedToPhone: cleanText(values.returnedToPhone) ?? null,
    returnNote: cleanText(values.returnNote) ?? null,
    returnedAt,
    returnedBy: user._id,
  });
  return runInTransaction(async () => {
    const item = await requireItem(_id);
    if (item.status !== Status.OPEN && item.status !== Status.MATCHED) {
      throw securityError('CONFLICT', `${item.itemNo} is ${item.status} and can no longer be returned.`);
    }
    await moveItem(item, [Status.OPEN, Status.MATCHED], $set, user, $set);
    if (item.status === Status.MATCHED && item.matchedItemId) {
      const other = await requireItem(item.matchedItemId);
      await moveItem(other, [Status.MATCHED], $set, user, $set);
    }
    return Items.findOneAsync(_id);
  });
}

/** Closes an open item that won't be returned, with the note saying why and how. */
export async function disposeSecurityLostFoundItem(
  _id: string,
  note: string | null | undefined,
  user: ActingUser
) {
  const disposalNote = cleanText(note);
  if (!disposalNote) {
    throw securityError('BAD_USER_INPUT', 'Say what was done with the item, or why it is closed.');
  }
  return runInTransaction(async () => {
    const item = await requireItem(_id);
    if (item.status !== Status.OPEN) {
      throw securityError(
        'CONFLICT',
        item.status === Status.MATCHED
          ? 'This item is matched. Undo the match first, or return it.'
          : `${item.itemNo} is ${item.status} and can no longer be changed.`
      );
    }
    const fields = {
      status: Status.DISPOSED,
      disposalNote,
      disposedAt: new Date(),
      disposedBy: user._id,
    };
    await moveItem(item, [Status.OPEN], fields, user, { status: Status.DISPOSED, disposalNote });
    return Items.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getSecurityLostFoundItem(_id: string) {
  return Items.findOneAsync({ _id: { $eq: _id } });
}

export interface SecurityLostFoundFilter {
  kind?: string | null;
  statuses?: string[] | null;
  eventId?: string | null;
  areaId?: string | null;
  /** The item number, description, contact or location contains this. */
  text?: string | null;
  occurredFrom?: DateInput;
  occurredTo?: DateInput;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSecurityLostFoundItems(filter: SecurityLostFoundFilter) {
  const selector: Record<string, unknown> = {};
  if (filter.kind) selector.kind = { $eq: filter.kind };
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.eventId) selector.eventId = { $eq: filter.eventId };
  if (filter.areaId) selector.areaId = { $eq: filter.areaId };
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [
      { itemNo: pattern },
      { description: pattern },
      { contactName: pattern },
      { contactPhone: pattern },
      { locationText: pattern },
    ];
  }
  const from = parseSecurityDate(filter.occurredFrom);
  const to = parseSecurityDate(filter.occurredTo);
  if (from || to) {
    selector.occurredAt = {
      ...(from ? { $gte: startOfDay(from) } : {}),
      ...(to ? { $lte: endOfDay(to) } : {}),
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Items.find(selector, {
      sort: { occurredAt: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Items.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/**
 * Open entries of the other kind that could be the same item, for matching:
 * the latest first, optionally narrowed by text.
 */
export async function searchSecurityLostFoundMatchCandidates(_id: string, text?: string | null) {
  const item = await requireItem(_id);
  const selector: Record<string, unknown> = {
    kind: item.kind === Kind.LOST ? Kind.FOUND : Kind.LOST,
    status: Status.OPEN,
  };
  const search = cleanText(text);
  if (search) {
    const pattern = { $regex: escapeRegExp(search), $options: 'i' };
    selector.$or = [{ itemNo: pattern }, { description: pattern }, { locationText: pattern }];
  }
  return Items.find(selector, { sort: { occurredAt: -1 }, limit: 50 }).fetchAsync();
}

/** The indexes the register, its filters and its numbers rely on. */
export async function ensureSecurityLostFoundIndexes() {
  const raw = Items.rawCollection();
  await raw.createIndex({ itemNo: 1 }, { unique: true });
  await raw.createIndex({ occurredAt: -1, createdAt: -1 });
  await raw.createIndex({ kind: 1, status: 1, occurredAt: -1 });
  await raw.createIndex({ eventId: 1, occurredAt: -1 });
}
