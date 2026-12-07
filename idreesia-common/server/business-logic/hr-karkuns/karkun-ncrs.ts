import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_NCR_SEVERITIES,
  KARKUN_NCR_SOURCES,
  KarkunNcrStatus as NcrStatus,
  OPEN_KARKUN_NCR_STATUSES as OPEN_NCR_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyLocations,
  KarkunNcrs as Ncrs,
  type KarkunNcrDocument as NcrDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  parseHrDate,
  requireHrDate,
  requireText,
  type ActingUser,
} from '../hr-common/internal';
import { CURRENT_KARKUN_SELECTOR } from './karkun-competences';
import { nextKarkunNumber } from './karkun-numbering';

/*
 * Karkun nonconformances (NCRs) about duties, and their corrective actions.
 * Kept apart from the HR - Employees NCRs. An NCR can name the duty, one of
 * its locations, and the karkun it is about.
 *
 * open → investigating → action-planned (needs the root cause and at least one
 * action) → implemented (every action done) → verified (the actions worked)
 * → closed. A verification that finds the actions did not work sends it back
 * to action-planned, to add or redo actions. Anything before closed can be
 * cancelled.
 *
 * A restricted NCR (a conduct concern about a karkun, say) is hidden from everyone without the
 * restricted permission: callers pass `canSeeRestricted`, and a hidden one
 * behaves as if it did not exist.
 */

type DateInput = string | number | Date | null | undefined;

export interface KarkunNcrAccess {
  canSeeRestricted: boolean;
}

const LABEL = 'This NCR';

/** Mongo selector for the NCRs the caller may see. */
export const visibleKarkunNcrSelector = ({ canSeeRestricted }: KarkunNcrAccess) =>
  canSeeRestricted ? {} : { isRestricted: { $ne: true } };

// A restricted NCR's audit entries carry no details, since the audit log
// is read more widely than the NCR itself.
const audit = (
  ncr: Pick<NcrDocument, '_id' | 'isRestricted'>,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: ncr._id,
    entityType: EntityType.HR_KARKUN_NCR,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues: ncr.isRestricted
      ? { restricted: true, ...(auditValues.status ? { status: auditValues.status } : {}) }
      : auditValues,
  });

async function requireNcr(_id: string, access: KarkunNcrAccess) {
  const ncr = await Ncrs.findOneAsync({ _id, ...visibleKarkunNcrSelector(access) });
  if (!ncr) throw hrError('NOT_FOUND', 'That NCR was not found.');
  return ncr;
}

function assertNotFinished(ncr: NcrDocument) {
  if (!(OPEN_NCR_STATUSES as string[]).includes(ncr.status)) {
    throw hrError('CONFLICT', `${LABEL} is ${ncr.status} and can no longer be changed.`);
  }
}

function assertVersion(ncr: NcrDocument, version: number) {
  if (ncr.version !== version) {
    throw hrError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);
  }
}

export interface KarkunNcrValues {
  title: string;
  raisedOn?: DateInput;
  dutyId?: string | null;
  locationId?: string | null;
  personId?: string | null;
  source: string;
  sourceRefId?: string | null;
  severity: string;
  description: string;
  rootCause?: string | null;
  isRestricted?: boolean | null;
}

async function cleanNcr(values: KarkunNcrValues, access: KarkunNcrAccess) {
  if (!(KARKUN_NCR_SOURCES as string[]).includes(values.source)) {
    throw hrError('BAD_USER_INPUT', 'Please choose where the NCR came from.');
  }
  if (!(KARKUN_NCR_SEVERITIES as string[]).includes(values.severity)) {
    throw hrError('BAD_USER_INPUT', 'Please choose the severity.');
  }
  const isRestricted = !!values.isRestricted;
  if (isRestricted && !access.canSeeRestricted) {
    throw hrError('FORBIDDEN', 'Only users who can see restricted NCRs can restrict one.');
  }
  const personId = cleanText(values.personId) ?? null;
  if (
    personId &&
    !(await People.findOneAsync(
      { _id: { $eq: personId }, ...CURRENT_KARKUN_SELECTOR },
      { fields: { _id: 1 } }
    ))
  ) {
    throw hrError('NOT_FOUND', 'That karkun was not found.');
  }
  const dutyId = cleanText(values.dutyId) ?? null;
  if (dutyId && !(await Duties.findOneAsync({ _id: { $eq: dutyId } }, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'That duty was not found.');
  }
  const locationId = cleanText(values.locationId) ?? null;
  if (locationId) {
    if (!dutyId) throw hrError('BAD_USER_INPUT', 'Choose the duty of the location.');
    const location = await DutyLocations.findOneAsync(
      { _id: { $eq: locationId } },
      { fields: { dutyId: 1 } }
    );
    if (!location || location.dutyId !== dutyId) {
      throw hrError('NOT_FOUND', 'That location of the duty was not found.');
    }
  }
  const description = cleanText(values.description);
  if (!description) throw hrError('BAD_USER_INPUT', 'Please describe the nonconformance.');
  // A picked date is already the start of the user's day: keep it as sent.
  const raisedOn = parseHrDate(values.raisedOn) ?? startOfDay(new Date());
  if (raisedOn > endOfDay(new Date())) {
    throw hrError('BAD_USER_INPUT', 'The date raised can not be in the future.');
  }
  return {
    title: requireText(values.title, 'Title'),
    raisedOn,
    dutyId,
    locationId,
    personId,
    source: values.source,
    sourceRefId: cleanText(values.sourceRefId) ?? null,
    severity: values.severity,
    description,
    rootCause: cleanText(values.rootCause) ?? null,
    isRestricted,
  };
}

// Splits values into $set and $unset, so empty optional fields are removed.
function setAndUnset(values: Record<string, unknown>) {
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, ''> = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value === null || value === undefined) $unset[key] = '';
    else $set[key] = value;
  });
  return { $set, $unset };
}

export async function createKarkunNcr(
  values: KarkunNcrValues,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  const clean = await cleanNcr(values, access);
  return runInTransaction(async () => {
    const date = new Date();
    const { $set } = setAndUnset(clean);
    const ncrNo = await nextKarkunNumber('KNCR', clean.raisedOn);
    const _id = await Ncrs.insertAsync({
      ...($set as typeof clean),
      ncrNo,
      status: NcrStatus.OPEN,
      actions: [],
      verifications: [],
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit({ _id, isRestricted: clean.isRestricted }, OperationType.CREATE, user, {
      ncrNo,
      ...$set,
    });
    return Ncrs.findOneAsync(_id);
  });
}

/** Changes an unfinished NCR's details, including its root cause. */
export async function updateKarkunNcr(
  _id: string,
  version: number,
  values: KarkunNcrValues,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  const clean = await cleanNcr(values, access);
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    assertNotFinished(ncr);
    assertVersion(ncr, version);
    const { $set, $unset } = setAndUnset(clean);
    const changed = await Ncrs.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version } },
      {
        $set: { ...$set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys($unset).length ? { $unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);
    }
    await audit({ _id, isRestricted: clean.isRestricted || ncr.isRestricted }, OperationType.UPDATE, user, $set);
    return Ncrs.findOneAsync(_id);
  });
}

// ---------------------------------------------------------------------------
// Corrective actions
// ---------------------------------------------------------------------------

const EDITABLE_ACTION_STATUSES: string[] = [
  NcrStatus.OPEN,
  NcrStatus.INVESTIGATING,
  NcrStatus.ACTION_PLANNED,
];

export interface KarkunNcrActionValues {
  description: string;
  ownerPersonId?: string | null;
  dueDate: DateInput;
}

async function cleanAction(values: KarkunNcrActionValues) {
  const ownerPersonId = cleanText(values.ownerPersonId) ?? null;
  if (
    ownerPersonId &&
    !(await People.findOneAsync(
      { _id: { $eq: ownerPersonId }, ...CURRENT_KARKUN_SELECTOR },
      { fields: { _id: 1 } }
    ))
  ) {
    throw hrError('NOT_FOUND', 'The person responsible was not found.');
  }
  const description = cleanText(values.description);
  if (!description) throw hrError('BAD_USER_INPUT', 'Please describe the action.');
  return {
    description,
    ...(ownerPersonId ? { ownerPersonId } : {}),
    dueDate: requireHrDate(values.dueDate, 'due date'),
  };
}

async function saveActions(
  ncr: NcrDocument,
  actions: NcrDocument['actions'],
  user: ActingUser,
  auditValues: Record<string, unknown>
) {
  const changed = await Ncrs.updateAsync(
    { _id: { $eq: ncr._id }, version: { $eq: ncr.version } },
    {
      $set: { actions, updatedAt: new Date(), updatedBy: user._id },
      $inc: { version: 1 },
    }
  );
  if (!changed) {
    throw hrError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);
  }
  await audit(ncr, OperationType.UPDATE, user, auditValues);
  return Ncrs.findOneAsync(ncr._id);
}

function assertActionsEditable(ncr: NcrDocument) {
  if (!EDITABLE_ACTION_STATUSES.includes(ncr.status)) {
    throw hrError('CONFLICT', 'Actions can only be changed until they are implemented.');
  }
}

export async function addKarkunNcrAction(
  ncrId: string,
  values: KarkunNcrActionValues,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  const action = await cleanAction(values);
  return runInTransaction(async () => {
    const ncr = await requireNcr(ncrId, access);
    assertActionsEditable(ncr);
    const added = { _id: Random.id(), ...action };
    return saveActions(ncr, [...ncr.actions, added], user, { addedAction: added });
  });
}

export async function updateKarkunNcrAction(
  ncrId: string,
  actionId: string,
  values: KarkunNcrActionValues,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  const action = await cleanAction(values);
  return runInTransaction(async () => {
    const ncr = await requireNcr(ncrId, access);
    assertActionsEditable(ncr);
    const existing = ncr.actions.find(item => item._id === actionId);
    if (!existing) throw hrError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) throw hrError('CONFLICT', 'A completed action can not be changed.');
    const actions = ncr.actions.map(item => (item._id === actionId ? { _id: actionId, ...action } : item));
    return saveActions(ncr, actions, user, { updatedAction: { _id: actionId, ...action } });
  });
}

export async function removeKarkunNcrAction(
  ncrId: string,
  actionId: string,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(ncrId, access);
    assertActionsEditable(ncr);
    const existing = ncr.actions.find(item => item._id === actionId);
    if (!existing) throw hrError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) throw hrError('CONFLICT', 'A completed action can not be removed.');
    return saveActions(
      ncr,
      ncr.actions.filter(item => item._id !== actionId),
      user,
      { removedAction: existing }
    );
  });
}

/** Marks a planned action done. */
export async function completeKarkunNcrAction(
  ncrId: string,
  actionId: string,
  completedOn: DateInput,
  remarks: string | null | undefined,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(ncrId, access);
    if (ncr.status !== NcrStatus.ACTION_PLANNED) {
      throw hrError('CONFLICT', 'Actions are completed once they are planned.');
    }
    const existing = ncr.actions.find(item => item._id === actionId);
    if (!existing) throw hrError('NOT_FOUND', 'That action was not found.');
    if (existing.completedOn) throw hrError('CONFLICT', 'That action is already done.');
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(completedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    const note = cleanText(remarks);
    const done = {
      ...existing,
      completedOn: date,
      completedBy: user._id,
      ...(note ? { remarks: note } : {}),
    };
    const actions = ncr.actions.map(item => (item._id === actionId ? done : item));
    return saveActions(ncr, actions, user, { completedAction: done });
  });
}

// ---------------------------------------------------------------------------
// Workflow
// ---------------------------------------------------------------------------

async function move(
  ncr: NcrDocument,
  from: string[],
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>
) {
  await moveStatus(Ncrs as never, ncr._id, from, fields, user, LABEL);
  await audit(ncr, OperationType.UPDATE, user, auditValues);
  return Ncrs.findOneAsync(ncr._id);
}

export async function startKarkunNcrInvestigation(_id: string, access: KarkunNcrAccess, user: ActingUser) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    return move(ncr, [NcrStatus.OPEN], { status: NcrStatus.INVESTIGATING }, user, {
      status: NcrStatus.INVESTIGATING,
    });
  });
}

/** The investigation is done: the root cause is known and actions are planned. */
export async function planKarkunNcrActions(_id: string, access: KarkunNcrAccess, user: ActingUser) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    if (!ncr.rootCause) throw hrError('BAD_USER_INPUT', 'Record the root cause first.');
    if (!ncr.actions.length) throw hrError('BAD_USER_INPUT', 'Add at least one corrective action.');
    return move(
      ncr,
      [NcrStatus.OPEN, NcrStatus.INVESTIGATING],
      { status: NcrStatus.ACTION_PLANNED },
      user,
      { status: NcrStatus.ACTION_PLANNED }
    );
  });
}

export async function markKarkunNcrImplemented(_id: string, access: KarkunNcrAccess, user: ActingUser) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    const pending = ncr.actions.filter(item => !item.completedOn);
    if (!ncr.actions.length || pending.length) {
      throw hrError('BAD_USER_INPUT', 'Complete every action first.');
    }
    return move(ncr, [NcrStatus.ACTION_PLANNED], { status: NcrStatus.IMPLEMENTED }, user, {
      status: NcrStatus.IMPLEMENTED,
    });
  });
}

/**
 * Records whether the actions worked. Effective: verified. Not effective:
 * back to action-planned, to add or redo actions.
 */
export async function verifyKarkunNcr(
  _id: string,
  effective: boolean,
  verifiedOn: DateInput,
  remarks: string | null | undefined,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(verifiedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    const note = cleanText(remarks);
    if (!effective && !note) {
      throw hrError('BAD_USER_INPUT', 'Say why the actions did not work.');
    }
    const verification = {
      effective,
      ...(note ? { remarks: note } : {}),
      verifiedOn: date,
      verifiedBy: user._id,
    };
    const status = effective ? NcrStatus.VERIFIED : NcrStatus.ACTION_PLANNED;
    return move(
      ncr,
      [NcrStatus.IMPLEMENTED],
      { status, verifications: [...ncr.verifications, verification] },
      user,
      { status, verification }
    );
  });
}

export async function closeKarkunNcr(_id: string, access: KarkunNcrAccess, user: ActingUser) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    return move(
      ncr,
      [NcrStatus.VERIFIED],
      { status: NcrStatus.CLOSED, closedAt: new Date(), closedBy: user._id },
      user,
      { status: NcrStatus.CLOSED }
    );
  });
}

export async function cancelKarkunNcr(
  _id: string,
  cancellationReason: string | null | undefined,
  access: KarkunNcrAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const ncr = await requireNcr(_id, access);
    const reason = cleanText(cancellationReason);
    return move(
      ncr,
      OPEN_NCR_STATUSES,
      {
        status: NcrStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        ...(reason ? { cancellationReason: reason } : {}),
      },
      user,
      { status: NcrStatus.CANCELLED, cancellationReason: reason ?? null }
    );
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getKarkunNcr(_id: string, access: KarkunNcrAccess) {
  return Ncrs.findOneAsync({ _id, ...visibleKarkunNcrSelector(access) });
}

export interface KarkunNcrFilter {
  statuses?: string[] | null;
  severity?: string | null;
  source?: string | null;
  dutyId?: string | null;
  personId?: string | null;
  /** Only NCRs with an action past its due date and not done. */
  overdueActions?: boolean | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchKarkunNcrs(filter: KarkunNcrFilter, access: KarkunNcrAccess) {
  const selector: Record<string, unknown> = { ...visibleKarkunNcrSelector(access) };
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.severity) selector.severity = filter.severity;
  if (filter.source) selector.source = filter.source;
  if (filter.dutyId) selector.dutyId = filter.dutyId;
  if (filter.personId) selector.personId = filter.personId;
  if (filter.overdueActions) {
    selector.status = {
      $in: (filter.statuses?.length ? filter.statuses : OPEN_NCR_STATUSES).filter(status =>
        (OPEN_NCR_STATUSES as string[]).includes(status)
      ),
    };
    selector.actions = {
      $elemMatch: { completedOn: null, dueDate: { $lt: startOfDay(new Date()) } },
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Ncrs.find(selector, {
      sort: { raisedOn: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Ncrs.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** Actions of unfinished NCRs past their due date and not done. */
export function countKarkunOverdueActions(ncr: Pick<NcrDocument, 'status' | 'actions'>, today = new Date()) {
  if (!(OPEN_NCR_STATUSES as string[]).includes(ncr.status)) return 0;
  const start = startOfDay(today);
  return ncr.actions.filter(item => !item.completedOn && item.dueDate < start).length;
}
