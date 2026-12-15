import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  SecurityIncidentCategoryKey,
  SecurityIncidentSource,
} from 'meteor/idreesia-common/constants/security/incidents';
import {
  SECURITY_INSPECTION_RESULTS,
  SecurityInspectionResult as Result,
  SecurityInspectionStatus as Status,
} from 'meteor/idreesia-common/constants/security/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityBooths,
  SecurityEvents,
  SecurityIncidentCategories,
  SecurityInspectionChecklists as Checklists,
  SecurityInspections as Inspections,
  type SecurityInspectionDocument as InspectionDocument,
  type SecurityInspectionFinding as Finding,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { createSecurityIncident, type SecurityIncidentAccess } from './incidents';
import {
  cleanText,
  parseSecurityDate,
  requireSecurityDate,
  requireText,
  setAndUnset,
  type ActingUser,
  type DateInput,
} from './internal';
import { nextSecurityNumber } from './security-numbering';

/*
 * Booth and area inspections. A checklist (Administration → Inspection
 * Checklists) lists what to check. An inspection of a booth or an area
 * copies the checklist's items as its findings when it is planned.
 *
 * planned → in-progress (record pass / fail / not applicable for each
 * finding) → completed (every finding has a result). Planned or in-progress
 * inspections can be cancelled. A failed finding can be raised as an
 * incident of the procedure breach category, while the inspection is in
 * progress or after it is completed.
 */

const LABEL = 'This inspection';

const conflict = () =>
  securityError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);

const audit = (
  entityType: string,
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

// ---------------------------------------------------------------------------
// Checklists
// ---------------------------------------------------------------------------

export interface SecurityInspectionChecklistValues {
  name: string;
  items: { _id?: string | null; title: string; guidance?: string | null }[];
  isActive: boolean;
}

function cleanChecklist(values: SecurityInspectionChecklistValues) {
  const items = (values.items ?? []).map(item => {
    const guidance = cleanText(item.guidance);
    return {
      _id: cleanText(item._id) ?? Random.id(),
      title: requireText(item.title, 'Each item'),
      ...(guidance ? { guidance } : {}),
    };
  });
  if (!items.length) throw securityError('BAD_USER_INPUT', 'Add at least one item.');
  return { name: requireText(values.name, 'Name'), items, isActive: !!values.isActive };
}

export async function createSecurityInspectionChecklist(
  values: SecurityInspectionChecklistValues,
  user: ActingUser
) {
  const doc = cleanChecklist(values);
  return runInTransaction(async () => {
    const date = new Date();
    const _id = await Checklists.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.SECURITY_INSPECTION_CHECKLIST, _id, OperationType.CREATE, user, doc);
    return Checklists.findOneAsync(_id);
  });
}

/** Changes a checklist. Inspections already planned keep their own copy. */
export async function updateSecurityInspectionChecklist(
  _id: string,
  values: SecurityInspectionChecklistValues,
  user: ActingUser
) {
  const doc = cleanChecklist(values);
  return runInTransaction(async () => {
    if (!(await Checklists.findOneAsync({ _id: { $eq: _id } }))) {
      throw securityError('NOT_FOUND', 'That checklist was not found.');
    }
    await Checklists.updateAsync(
      { _id: { $eq: _id } },
      { $set: { ...doc, updatedAt: new Date(), updatedBy: user._id } }
    );
    await audit(EntityType.SECURITY_INSPECTION_CHECKLIST, _id, OperationType.UPDATE, user, doc);
    return Checklists.findOneAsync(_id);
  });
}

export async function countSecurityInspectionChecklistUses(checklistId: string) {
  return Inspections.find({ checklistId: { $eq: checklistId } }).countAsync();
}

export async function removeSecurityInspectionChecklist(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countSecurityInspectionChecklistUses(_id)) > 0) {
      throw securityError('CONFLICT', 'Inspections use this checklist. Mark it inactive instead.');
    }
    const removed = await Checklists.removeAsync({ _id: { $eq: _id } });
    if (removed) {
      await audit(EntityType.SECURITY_INSPECTION_CHECKLIST, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

export async function allSecurityInspectionChecklists() {
  return Checklists.find({}, { sort: { name: 1 } }).fetchAsync();
}

// ---------------------------------------------------------------------------
// Inspections
// ---------------------------------------------------------------------------

async function requireInspection(_id: string) {
  const record = await Inspections.findOneAsync({ _id: { $eq: _id } });
  if (!record) throw securityError('NOT_FOUND', 'That inspection was not found.');
  return record;
}

/** Writes fields of an inspection only if nobody changed it and its status is one of `from`. */
async function saveInspection(
  record: InspectionDocument,
  from: string[],
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>,
  unset: Record<string, ''> = {}
) {
  const changed = await Inspections.updateAsync(
    { _id: { $eq: record._id }, version: { $eq: record.version }, status: { $in: from } },
    {
      $set: { ...fields, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw conflict();
  await audit(EntityType.SECURITY_INSPECTION, record._id, OperationType.UPDATE, user, auditValues);
  return Inspections.findOneAsync(record._id);
}

export interface SecurityInspectionValues {
  title: string;
  inspectionDate: DateInput;
  inspectorPersonId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  eventId?: string | null;
}

async function cleanInspection(values: SecurityInspectionValues, existing?: InspectionDocument) {
  const inspectorPersonId = cleanText(values.inspectorPersonId) ?? null;
  if (inspectorPersonId && inspectorPersonId !== existing?.inspectorPersonId) {
    const person = await People.findOneAsync(
      { _id: { $eq: inspectorPersonId }, deletedAt: { $exists: false } },
      { fields: { _id: 1 } }
    );
    if (!person) throw securityError('NOT_FOUND', 'The inspector was not found.');
  }
  const boothId = cleanText(values.boothId) ?? null;
  const areaId = cleanText(values.areaId) ?? null;
  if (!boothId && !areaId) {
    throw securityError('BAD_USER_INPUT', 'Pick the booth or the area that is inspected.');
  }
  if (boothId && !(await SecurityBooths.findOneAsync({ _id: { $eq: boothId } }))) {
    throw securityError('NOT_FOUND', 'That booth was not found.');
  }
  if (areaId) {
    const area = await SecurityAreas.findOneAsync({ _id: { $eq: areaId } });
    if (!area || (!area.isActive && existing?.areaId !== areaId)) {
      throw securityError('NOT_FOUND', 'That area was not found.');
    }
  }
  const eventId = cleanText(values.eventId) ?? null;
  if (eventId && !(await SecurityEvents.findOneAsync({ _id: { $eq: eventId } }))) {
    throw securityError('NOT_FOUND', 'That event was not found.');
  }
  return {
    title: requireText(values.title, 'Title'),
    inspectionDate: startOfDay(requireSecurityDate(values.inspectionDate, 'inspection date')),
    inspectorPersonId,
    boothId,
    areaId,
    eventId,
  };
}

/** Plans an inspection from an active checklist, copying its items as findings. */
export async function createSecurityInspection(
  checklistId: string,
  values: SecurityInspectionValues,
  user: ActingUser
) {
  const clean = await cleanInspection(values);
  return runInTransaction(async () => {
    const checklist = await Checklists.findOneAsync({ _id: { $eq: checklistId } });
    if (!checklist) throw securityError('NOT_FOUND', 'That checklist was not found.');
    if (!checklist.isActive) {
      throw securityError('BAD_USER_INPUT', `${checklist.name} is inactive.`);
    }
    const date = new Date();
    const { $set } = setAndUnset(clean);
    const inspectionNo = await nextSecurityNumber('SEC-INS', clean.inspectionDate);
    const _id = await Inspections.insertAsync({
      ...($set as unknown as InspectionDocument),
      inspectionNo,
      checklistId,
      checklistName: checklist.name,
      status: Status.PLANNED,
      findings: checklist.items.map(item => ({
        _id: Random.id(),
        itemId: item._id,
        title: item.title,
        ...(item.guidance ? { guidance: item.guidance } : {}),
      })),
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.SECURITY_INSPECTION, _id, OperationType.CREATE, user, {
      inspectionNo,
      checklistId,
      ...$set,
    });
    return Inspections.findOneAsync(_id);
  });
}

/** Changes a planned or in-progress inspection's details. */
export async function updateSecurityInspection(
  _id: string,
  version: number,
  values: SecurityInspectionValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireInspection(_id);
    if (record.status !== Status.PLANNED && record.status !== Status.IN_PROGRESS) {
      throw securityError('CONFLICT', `${LABEL} can no longer be changed.`);
    }
    if (record.version !== version) throw conflict();
    const clean = await cleanInspection(values, record);
    const { $set, $unset } = setAndUnset(clean);
    return saveInspection(record, [Status.PLANNED, Status.IN_PROGRESS], $set, user, $set, $unset);
  });
}

export async function startSecurityInspection(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireInspection(_id);
    if (record.status !== Status.PLANNED) {
      throw securityError('CONFLICT', `${LABEL} has already started.`);
    }
    return saveInspection(
      record,
      [Status.PLANNED],
      { status: Status.IN_PROGRESS, startedAt: new Date(), startedBy: user._id },
      user,
      { status: Status.IN_PROGRESS }
    );
  });
}

/** Records the result of one finding, and the inspector's notes. */
export async function recordSecurityInspectionFinding(
  inspectionId: string,
  findingId: string,
  result: string | null | undefined,
  notes: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireInspection(inspectionId);
    if (record.status !== Status.IN_PROGRESS) {
      throw securityError('CONFLICT', 'Findings are recorded while the inspection is in progress.');
    }
    const value = cleanText(result) ?? null;
    if (value && !(SECURITY_INSPECTION_RESULTS as string[]).includes(value)) {
      throw securityError('BAD_USER_INPUT', 'Please choose a result.');
    }
    const finding = record.findings.find(item => item._id === findingId);
    if (!finding) throw securityError('NOT_FOUND', 'That finding was not found.');
    if (finding.incidentId && value !== Result.FAIL) {
      throw securityError(
        'CONFLICT',
        'An incident was raised for this finding, so it stays failed.'
      );
    }
    const text = cleanText(notes);
    const updated: Finding = {
      _id: finding._id,
      title: finding.title,
      ...(finding.itemId ? { itemId: finding.itemId } : {}),
      ...(finding.guidance ? { guidance: finding.guidance } : {}),
      ...(finding.incidentId ? { incidentId: finding.incidentId } : {}),
      ...(value ? { result: value } : {}),
      ...(text ? { notes: text } : {}),
    };
    return saveInspection(
      record,
      [Status.IN_PROGRESS],
      { findings: record.findings.map(item => (item._id === findingId ? updated : item)) },
      user,
      { finding: { title: finding.title, result: value, notes: text ?? null } }
    );
  });
}

export async function completeSecurityInspection(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireInspection(_id);
    if (record.status !== Status.IN_PROGRESS) {
      throw securityError('CONFLICT', `${LABEL} is not in progress.`);
    }
    const open = record.findings.filter(item => !item.result);
    if (open.length) {
      throw securityError(
        'BAD_USER_INPUT',
        `Record a result for every finding first (${open.length} left).`
      );
    }
    return saveInspection(
      record,
      [Status.IN_PROGRESS],
      { status: Status.COMPLETED, completedAt: new Date(), completedBy: user._id },
      user,
      { status: Status.COMPLETED }
    );
  });
}

export async function cancelSecurityInspection(
  _id: string,
  cancellationReason: string | null | undefined,
  user: ActingUser
) {
  const reason = cleanText(cancellationReason);
  if (!reason) throw securityError('BAD_USER_INPUT', 'Please say why the inspection is cancelled.');
  return runInTransaction(async () => {
    const record = await requireInspection(_id);
    if (record.status !== Status.PLANNED && record.status !== Status.IN_PROGRESS) {
      throw securityError('CONFLICT', `${LABEL} can no longer be cancelled.`);
    }
    return saveInspection(
      record,
      [Status.PLANNED, Status.IN_PROGRESS],
      {
        status: Status.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        cancellationReason: reason,
      },
      user,
      { status: Status.CANCELLED, cancellationReason: reason }
    );
  });
}

/** The procedure breach category, which incidents raised from inspections and drills go in. */
export async function requireProcedureBreachCategory() {
  const category = await SecurityIncidentCategories.findOneAsync({
    systemKey: SecurityIncidentCategoryKey.PROCEDURE_BREACH,
  });
  if (!category) {
    throw securityError('NOT_FOUND', 'The procedure breach incident category is missing.');
  }
  return category;
}

export interface RaiseSecurityIncidentValues {
  severity: string;
  description?: string | null;
}

/**
 * Raises a failed finding as an incident of the procedure breach category,
 * at the inspected booth or area, and links it to the finding.
 */
export async function raiseSecurityIncidentFromInspectionFinding(
  inspectionId: string,
  findingId: string,
  values: RaiseSecurityIncidentValues,
  access: SecurityIncidentAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireInspection(inspectionId);
    if (record.status !== Status.IN_PROGRESS && record.status !== Status.COMPLETED) {
      throw securityError(
        'CONFLICT',
        'Incidents are raised while the inspection is in progress or after it is completed.'
      );
    }
    const finding = record.findings.find(item => item._id === findingId);
    if (!finding) throw securityError('NOT_FOUND', 'That finding was not found.');
    if (finding.incidentId) {
      throw securityError('CONFLICT', 'An incident was already raised for this finding.');
    }
    if (finding.result !== Result.FAIL) {
      throw securityError('BAD_USER_INPUT', 'Raise an incident from a failed finding.');
    }
    const category = await requireProcedureBreachCategory();
    const now = new Date();
    const incident = await createSecurityIncident(
      {
        title: `${record.inspectionNo}: ${finding.title}`,
        occurredAt: record.inspectionDate < now ? record.inspectionDate : now,
        categoryId: category._id,
        severity: values.severity,
        eventId: record.eventId ?? null,
        boothId: record.boothId ?? null,
        areaId: record.areaId ?? null,
        description:
          cleanText(values.description) ??
          finding.notes ??
          `Failed in inspection ${record.inspectionNo} (${record.title}).`,
        source: SecurityIncidentSource.INSPECTION,
        sourceRefId: record._id,
      },
      access,
      user
    );
    await saveInspection(
      record,
      [record.status],
      {
        findings: record.findings.map(item =>
          item._id === findingId ? { ...item, incidentId: incident!._id } : item
        ),
      },
      user,
      { finding: finding.title, incidentId: incident!._id }
    );
    return incident;
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getSecurityInspection(_id: string) {
  return Inspections.findOneAsync({ _id: { $eq: _id } });
}

export interface SecurityInspectionFilter {
  statuses?: string[] | null;
  checklistId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  eventId?: string | null;
  /** Only inspections with a failed finding. */
  withFailures?: boolean | null;
  /** The inspection number or title contains this. */
  text?: string | null;
  dateFrom?: DateInput;
  dateTo?: DateInput;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchSecurityInspections(filter: SecurityInspectionFilter) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.checklistId) selector.checklistId = { $eq: filter.checklistId };
  if (filter.boothId) selector.boothId = { $eq: filter.boothId };
  if (filter.areaId) selector.areaId = { $eq: filter.areaId };
  if (filter.eventId) selector.eventId = { $eq: filter.eventId };
  if (filter.withFailures) selector['findings.result'] = Result.FAIL;
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [{ inspectionNo: pattern }, { title: pattern }];
  }
  const from = parseSecurityDate(filter.dateFrom);
  const to = parseSecurityDate(filter.dateTo);
  if (from || to) {
    selector.inspectionDate = {
      ...(from ? { $gte: startOfDay(from) } : {}),
      ...(to ? { $lte: endOfDay(to) } : {}),
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Inspections.find(selector, {
      sort: { inspectionDate: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Inspections.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** The indexes the inspections list and its filters rely on. */
export async function ensureSecurityInspectionIndexes() {
  await Checklists.rawCollection().createIndex({ name: 1 });
  const raw = Inspections.rawCollection();
  await raw.createIndex({ inspectionNo: 1 }, { unique: true });
  await raw.createIndex({ inspectionDate: -1, createdAt: -1 });
  await raw.createIndex({ status: 1, inspectionDate: -1 });
  await raw.createIndex({ checklistId: 1 });
  await raw.createIndex({ boothId: 1, inspectionDate: -1 });
  await raw.createIndex({ areaId: 1, inspectionDate: -1 });
  await raw.createIndex({ eventId: 1, inspectionDate: -1 });
}
