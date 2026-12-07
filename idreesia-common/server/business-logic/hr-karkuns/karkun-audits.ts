import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_AUDIT_AUTO_CHECKS as AUDIT_AUTO_CHECKS,
  KARKUN_AUDIT_FINDING_RESULTS as AUDIT_FINDING_RESULTS,
  KarkunAuditAutoCheck as AuditAutoCheck,
  KarkunAuditFindingResult as AuditFindingResult,
  KarkunAuditStatus as HrAuditStatus,
  KarkunNcrSource as NcrSource,
  type KarkunAuditAutoCheckValue as AuditAutoCheckValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunAuditChecklists as AuditChecklists,
  KarkunAudits as HrAudits,
  type KarkunAuditDocument as HrAuditDocument,
  type KarkunAuditFinding as AuditFinding,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  requireHrDate,
  requireText,
  type ActingUser,
} from '../hr-common/internal';
import { CURRENT_KARKUN_SELECTOR } from './karkun-competences';
import { createKarkunNcr, type KarkunNcrAccess } from './karkun-ncrs';
import { nextKarkunNumber } from './karkun-numbering';
import {
  describeKarkunShiftSlot,
  findKarkunShiftsNotCovered,
  findKarkunShiftsWithoutCoordinator,
  findKarkunsMissingMandatoryCompetences,
  findKarkunsWithExpiredCompetences,
  findKarkunsWithOverdueInductions,
  findUnacknowledgedKarkunDocuments,
  getKarkunScopePersonIds,
} from './karkun-quality-checks';

/*
 * Duty readiness audits of HR - Karkuns, kept apart from the HR - Employees
 * audits. A checklist (Setup → Audit Checklists) lists what to check; some
 * items the ERP checks itself from the quality and duty records. An audit
 * covers some duties (none: every non-mehfil duty) and copies the
 * checklist's items as its findings when it is planned.
 *
 * planned → in-progress (record findings, run the automatic checks, raise
 * NCRs from nonconformities) → completed (every finding has a result).
 * Planned or in-progress audits can be cancelled.
 */

type DateInput = string | number | Date | null | undefined;

const LABEL = 'This audit';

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

export interface KarkunAuditChecklistValues {
  name: string;
  items: {
    _id?: string | null;
    title: string;
    guidance?: string | null;
    autoCheck?: string | null;
  }[];
  isActive: boolean;
}

function cleanChecklist(values: KarkunAuditChecklistValues) {
  const items = (values.items ?? []).map(item => {
    const autoCheck = cleanText(item.autoCheck);
    if (autoCheck && !(AUDIT_AUTO_CHECKS as string[]).includes(autoCheck)) {
      throw hrError('BAD_USER_INPUT', 'That automatic check is not known.');
    }
    const guidance = cleanText(item.guidance);
    return {
      _id: cleanText(item._id) ?? Random.id(),
      title: requireText(item.title, 'Each item'),
      ...(guidance ? { guidance } : {}),
      ...(autoCheck ? { autoCheck } : {}),
    };
  });
  if (!items.length) throw hrError('BAD_USER_INPUT', 'Add at least one item.');
  return { name: requireText(values.name, 'Name'), items, isActive: !!values.isActive };
}

export async function createKarkunAuditChecklist(
  values: KarkunAuditChecklistValues,
  user: ActingUser
) {
  const doc = cleanChecklist(values);
  return runInTransaction(async () => {
    const date = new Date();
    const _id = await AuditChecklists.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_AUDIT_CHECKLIST, _id, OperationType.CREATE, user, doc);
    return AuditChecklists.findOneAsync(_id);
  });
}

/** Changes a checklist. Audits already planned keep their own copy. */
export async function updateKarkunAuditChecklist(
  _id: string,
  values: KarkunAuditChecklistValues,
  user: ActingUser
) {
  const doc = cleanChecklist(values);
  return runInTransaction(async () => {
    if (!(await AuditChecklists.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That checklist was not found.');
    }
    await AuditChecklists.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_KARKUN_AUDIT_CHECKLIST, _id, OperationType.UPDATE, user, doc);
    return AuditChecklists.findOneAsync(_id);
  });
}

export async function countKarkunAuditChecklistUses(checklistId: string) {
  return HrAudits.find({ checklistId }).countAsync();
}

export async function removeKarkunAuditChecklist(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countKarkunAuditChecklistUses(_id)) > 0) {
      throw hrError('CONFLICT', 'Audits use this checklist. Mark it inactive instead.');
    }
    const removed = await AuditChecklists.removeAsync(_id);
    if (removed) await audit(EntityType.HR_KARKUN_AUDIT_CHECKLIST, _id, OperationType.DELETE, user, {});
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Audits
// ---------------------------------------------------------------------------

async function requireAudit(_id: string) {
  const record = await HrAudits.findOneAsync(_id);
  if (!record) throw hrError('NOT_FOUND', 'That audit was not found.');
  return record;
}

function assertInProgress(record: HrAuditDocument) {
  if (record.status !== HrAuditStatus.IN_PROGRESS) {
    throw hrError('CONFLICT', 'Findings are recorded while the audit is in progress.');
  }
}

export interface KarkunAuditValues {
  title: string;
  auditDate: DateInput;
  auditorPersonId?: string | null;
  dutyIds?: string[] | null;
}

async function cleanAudit(values: KarkunAuditValues) {
  const auditorPersonId = cleanText(values.auditorPersonId) ?? null;
  if (
    auditorPersonId &&
    !(await People.findOneAsync(
      { _id: { $eq: auditorPersonId }, ...CURRENT_KARKUN_SELECTOR },
      { fields: { _id: 1 } }
    ))
  ) {
    throw hrError('NOT_FOUND', 'The auditor was not found among the karkuns.');
  }
  const dutyIds = [...new Set((values.dutyIds ?? []).filter(Boolean))] as string[];
  const duties = (await Duties.find(
    { _id: { $in: dutyIds } },
    { fields: { isMehfilDuty: 1 } }
  ).fetchAsync()) as Array<{ _id: string; isMehfilDuty?: boolean }>;
  if (duties.length !== dutyIds.length || duties.some(duty => duty.isMehfilDuty)) {
    throw hrError('NOT_FOUND', 'One of the duties was not found.');
  }
  return {
    title: requireText(values.title, 'Title'),
    auditDate: requireHrDate(values.auditDate, 'audit date'),
    auditorPersonId,
    dutyIds,
  };
}

/** Plans an audit from an active checklist, copying its items as findings. */
export async function createKarkunAudit(
  checklistId: string,
  values: KarkunAuditValues,
  user: ActingUser
) {
  const clean = await cleanAudit(values);
  return runInTransaction(async () => {
    const checklist = await AuditChecklists.findOneAsync(checklistId);
    if (!checklist) throw hrError('NOT_FOUND', 'That checklist was not found.');
    if (!checklist.isActive) throw hrError('BAD_USER_INPUT', `${checklist.name} is inactive.`);
    const date = new Date();
    const { auditorPersonId, ...rest } = clean;
    const auditNo = await nextKarkunNumber('KAUD', clean.auditDate);
    const _id = await HrAudits.insertAsync({
      auditNo,
      ...rest,
      ...(auditorPersonId ? { auditorPersonId } : {}),
      checklistId,
      checklistName: checklist.name,
      status: HrAuditStatus.PLANNED,
      findings: checklist.items.map(item => ({
        _id: Random.id(),
        itemId: item._id,
        title: item.title,
        ...(item.guidance ? { guidance: item.guidance } : {}),
        ...(item.autoCheck ? { autoCheck: item.autoCheck } : {}),
      })),
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_AUDIT, _id, OperationType.CREATE, user, { auditNo, checklistId, ...clean });
    return HrAudits.findOneAsync(_id);
  });
}

export async function updateKarkunAudit(
  _id: string,
  version: number,
  values: KarkunAuditValues,
  user: ActingUser
) {
  const clean = await cleanAudit(values);
  return runInTransaction(async () => {
    const record = await requireAudit(_id);
    if (record.status !== HrAuditStatus.PLANNED && record.status !== HrAuditStatus.IN_PROGRESS) {
      throw hrError('CONFLICT', `${LABEL} can no longer be changed.`);
    }
    const { auditorPersonId, ...rest } = clean;
    const changed = await HrAudits.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version } },
      {
        $set: {
          ...rest,
          ...(auditorPersonId ? { auditorPersonId } : {}),
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        ...(auditorPersonId ? {} : { $unset: { auditorPersonId: '' } }),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);
    }
    await audit(EntityType.HR_KARKUN_AUDIT, _id, OperationType.UPDATE, user, clean);
    return HrAudits.findOneAsync(_id);
  });
}

async function saveFindings(
  record: HrAuditDocument,
  findings: AuditFinding[],
  user: ActingUser,
  auditValues: Record<string, unknown>
) {
  const changed = await HrAudits.updateAsync(
    { _id: { $eq: record._id }, version: { $eq: record.version } },
    { $set: { findings, updatedAt: new Date(), updatedBy: user._id }, $inc: { version: 1 } }
  );
  if (!changed) {
    throw hrError('CONFLICT', `${LABEL} was changed by someone else. Reload and try again.`);
  }
  await audit(EntityType.HR_KARKUN_AUDIT, record._id, OperationType.UPDATE, user, auditValues);
  return HrAudits.findOneAsync(record._id);
}

export async function startKarkunAudit(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    await requireAudit(_id);
    await moveStatus(
      HrAudits as never,
      _id,
      [HrAuditStatus.PLANNED],
      { status: HrAuditStatus.IN_PROGRESS, startedAt: new Date(), startedBy: user._id },
      user,
      LABEL
    );
    await audit(EntityType.HR_KARKUN_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.IN_PROGRESS,
    });
    return HrAudits.findOneAsync(_id);
  });
}

/** Records the result of one finding, and the auditor's notes. */
export async function recordKarkunAuditFinding(
  auditId: string,
  findingId: string,
  result: string | null | undefined,
  notes: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireAudit(auditId);
    assertInProgress(record);
    const value = cleanText(result) ?? null;
    if (value && !(AUDIT_FINDING_RESULTS as string[]).includes(value)) {
      throw hrError('BAD_USER_INPUT', 'Please choose a result.');
    }
    const finding = record.findings.find(item => item._id === findingId);
    if (!finding) throw hrError('NOT_FOUND', 'That finding was not found.');
    const text = cleanText(notes);
    // Recorded by hand: no longer isAutoResult, so re-running the automatic
    // checks keeps it.
    const updated: AuditFinding = {
      _id: finding._id,
      title: finding.title,
      ...(finding.itemId ? { itemId: finding.itemId } : {}),
      ...(finding.guidance ? { guidance: finding.guidance } : {}),
      ...(finding.autoCheck ? { autoCheck: finding.autoCheck } : {}),
      ...(finding.affectedPersonIds ? { affectedPersonIds: finding.affectedPersonIds } : {}),
      ...(finding.ncrId ? { ncrId: finding.ncrId } : {}),
      ...(value ? { result: value } : {}),
      ...(text ? { notes: text } : {}),
    };
    return saveFindings(
      record,
      record.findings.map(item => (item._id === findingId ? updated : item)),
      user,
      { finding: { title: finding.title, result: value, notes: text ?? null } }
    );
  });
}

/** Who (or what) an automatic check finds, among the duties in scope. */
async function runAutoCheck(
  check: AuditAutoCheckValue,
  dutyIds: string[]
): Promise<{ personIds: string[]; found: number; notes: string }> {
  switch (check) {
    case AuditAutoCheck.SHIFT_NOT_COVERED: {
      const slots = await findKarkunShiftsNotCovered(dutyIds);
      return {
        personIds: [],
        found: slots.length,
        notes: slots.length
          ? `${slots.length} ${slots.length === 1 ? 'shift has' : 'shifts have'} no team: ${slots
              .map(describeKarkunShiftSlot)
              .join('; ')}.`
          : 'Every shift at every location has a team.',
      };
    }
    case AuditAutoCheck.SHIFT_WITHOUT_COORDINATOR: {
      const slots = await findKarkunShiftsWithoutCoordinator(dutyIds);
      return {
        personIds: [],
        found: slots.length,
        notes: slots.length
          ? `${slots.length} ${slots.length === 1 ? 'shift is' : 'shifts are'} covered by a team with no coordinator: ${slots
              .map(describeKarkunShiftSlot)
              .join('; ')}.`
          : 'Every team covering a shift has a coordinator.',
      };
    }
    default:
      break;
  }
  const scope = await getKarkunScopePersonIds(dutyIds);
  const people = (personIds: string[], notes: string) => ({
    personIds,
    found: personIds.length,
    notes,
  });
  switch (check) {
    case AuditAutoCheck.MISSING_MANDATORY_COMPETENCE: {
      const found = await findKarkunsMissingMandatoryCompetences(dutyIds);
      return people(
        found,
        found.length
          ? `${found.length} of ${scope.length} karkuns are missing a mandatory competence of their duty, or hold it below the required level.`
          : `All ${scope.length} karkuns hold their duties' mandatory competences.`
      );
    }
    case AuditAutoCheck.EXPIRED_COMPETENCE: {
      const found = await findKarkunsWithExpiredCompetences(dutyIds);
      return people(
        found,
        found.length
          ? `${found.length} of ${scope.length} karkuns hold an expired competence their duty requires.`
          : 'No required competence has expired.'
      );
    }
    case AuditAutoCheck.DOCUMENT_NOT_ACKNOWLEDGED: {
      const documents = await findUnacknowledgedKarkunDocuments(scope);
      const found = [...new Set(documents.flatMap(item => item.personIds))];
      return people(
        found,
        found.length
          ? `${found.length} karkuns have not acknowledged: ${documents
              .map(item => `${item.documentNo} (${item.personIds.length})`)
              .join(', ')}.`
          : 'Every karkun has acknowledged the current revision of the documents that apply to them.'
      );
    }
    default: {
      const found = await findKarkunsWithOverdueInductions(scope);
      return people(
        found,
        found.length
          ? `${found.length} karkuns have an induction still open after 30 days.`
          : 'No induction is overdue.'
      );
    }
  }
}

/**
 * Fills in the automatic findings from the quality and duty records:
 * conforms when nothing is found, a nonconformity otherwise, with who was
 * found (shift checks describe the shifts in the notes instead). Can be run
 * again: it refreshes the results it set itself, but findings with an NCR
 * are left as they are, and a result recorded by hand (with its notes) is
 * kept, with only who was found brought up to date.
 */
export async function runKarkunAuditAutoChecks(auditId: string, user: ActingUser) {
  const record = await requireAudit(auditId);
  assertInProgress(record);
  const checks = await Promise.all(
    record.findings.map(async finding =>
      finding.autoCheck && !finding.ncrId
        ? { _id: finding._id, ...(await runAutoCheck(finding.autoCheck as AuditAutoCheckValue, record.dutyIds)) }
        : null
    )
  );
  const byId = new Map(checks.filter(Boolean).map(check => [check!._id, check!]));
  return runInTransaction(async () => {
    const current = await requireAudit(auditId);
    assertInProgress(current);
    const findings = current.findings.map(finding => {
      const check = byId.get(finding._id);
      if (!check || finding.ncrId) return finding;
      // A result or notes recorded by hand are kept; who was found is
      // always brought up to date.
      if (!finding.isAutoResult && (finding.result || finding.notes)) {
        return { ...finding, affectedPersonIds: check.personIds };
      }
      return {
        ...finding,
        result: check.found ? AuditFindingResult.NONCONFORM : AuditFindingResult.CONFORM,
        notes: check.notes,
        affectedPersonIds: check.personIds,
        isAutoResult: true,
      };
    });
    return saveFindings(current, findings, user, {
      autoChecks: [...byId.values()].map(check => ({ _id: check._id, found: check.found })),
    });
  });
}

/** Raises an NCR from a nonconformity or observation, and links it to the finding. */
export async function raiseKarkunNcrFromAuditFinding(
  auditId: string,
  findingId: string,
  values: { severity: string; description?: string | null },
  access: KarkunNcrAccess,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireAudit(auditId);
    assertInProgress(record);
    const finding = record.findings.find(item => item._id === findingId);
    if (!finding) throw hrError('NOT_FOUND', 'That finding was not found.');
    if (finding.ncrId) throw hrError('CONFLICT', 'An NCR was already raised for this finding.');
    if (
      finding.result !== AuditFindingResult.NONCONFORM &&
      finding.result !== AuditFindingResult.OBSERVATION
    ) {
      throw hrError('BAD_USER_INPUT', 'Raise an NCR from a nonconformity or an observation.');
    }
    const ncr = await createKarkunNcr(
      {
        title: `${record.auditNo}: ${finding.title}`,
        source: NcrSource.AUDIT,
        sourceRefId: record._id,
        severity: values.severity,
        description:
          cleanText(values.description) ??
          finding.notes ??
          `Found in duty readiness audit ${record.auditNo}.`,
        dutyId: record.dutyIds.length === 1 ? record.dutyIds[0] : null,
      },
      access,
      user
    );
    await saveFindings(
      record,
      record.findings.map(item => (item._id === findingId ? { ...item, ncrId: ncr!._id } : item)),
      user,
      { finding: finding.title, ncrId: ncr!._id }
    );
    return ncr;
  });
}

export async function completeKarkunAudit(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireAudit(_id);
    const open = record.findings.filter(item => !item.result);
    if (open.length) {
      throw hrError('BAD_USER_INPUT', `Record a result for every finding first (${open.length} left).`);
    }
    await moveStatus(
      HrAudits as never,
      _id,
      [HrAuditStatus.IN_PROGRESS],
      { status: HrAuditStatus.COMPLETED, completedAt: new Date(), completedBy: user._id },
      user,
      LABEL
    );
    await audit(EntityType.HR_KARKUN_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.COMPLETED,
    });
    return HrAudits.findOneAsync(_id);
  });
}

export async function cancelKarkunAudit(
  _id: string,
  cancellationReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireAudit(_id);
    const reason = cleanText(cancellationReason);
    await moveStatus(
      HrAudits as never,
      _id,
      [HrAuditStatus.PLANNED, HrAuditStatus.IN_PROGRESS],
      {
        status: HrAuditStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        ...(reason ? { cancellationReason: reason } : {}),
      },
      user,
      LABEL
    );
    await audit(EntityType.HR_KARKUN_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.CANCELLED,
      cancellationReason: reason ?? null,
    });
    return HrAudits.findOneAsync(_id);
  });
}

export interface KarkunAuditFilter {
  statuses?: string[] | null;
  checklistId?: string | null;
  dutyId?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchKarkunAudits(filter: KarkunAuditFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.checklistId) selector.checklistId = filter.checklistId;
  // Audits of that duty, and those covering every duty.
  if (filter.dutyId) selector.$or = [{ dutyIds: filter.dutyId }, { dutyIds: { $size: 0 } }];
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    HrAudits.find(selector, {
      sort: { auditDate: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    HrAudits.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}
