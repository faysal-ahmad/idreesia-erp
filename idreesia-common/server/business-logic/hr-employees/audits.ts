import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  AUDIT_AUTO_CHECKS,
  AUDIT_FINDING_RESULTS,
  AuditAutoCheck,
  AuditFindingResult,
  HrAuditStatus,
  NcrSource,
  type AuditAutoCheckValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  AuditChecklists,
  HrAudits,
  Jobs,
  type AuditFinding,
  type HrAuditDocument,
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
import { createNcr, type NcrAccess } from './ncrs';
import { nextHrNumber } from './numbering';
import {
  findExpiredCompetences,
  findMissingMandatoryCompetences,
  findOverdueInductions,
  findProbationWithoutAppraisal,
  findUnacknowledgedDocuments,
  getScopePersonIds,
} from './quality-checks';

/*
 * Internal HR audits. A checklist (Setup → Audit Checklists) lists what to
 * check; some items the ERP checks itself from the quality records. An audit
 * copies the checklist's items as its findings when it is planned.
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

export interface AuditChecklistValues {
  name: string;
  items: {
    _id?: string | null;
    title: string;
    guidance?: string | null;
    autoCheck?: string | null;
  }[];
  isActive: boolean;
}

function cleanChecklist(values: AuditChecklistValues) {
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

export async function createAuditChecklist(values: AuditChecklistValues, user: ActingUser) {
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
    await audit(EntityType.HR_AUDIT_CHECKLIST, _id, OperationType.CREATE, user, doc);
    return AuditChecklists.findOneAsync(_id);
  });
}

/** Changes a checklist. Audits already planned keep their own copy. */
export async function updateAuditChecklist(
  _id: string,
  values: AuditChecklistValues,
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
    await audit(EntityType.HR_AUDIT_CHECKLIST, _id, OperationType.UPDATE, user, doc);
    return AuditChecklists.findOneAsync(_id);
  });
}

export async function countAuditChecklistUses(checklistId: string) {
  return HrAudits.find({ checklistId }).countAsync();
}

export async function removeAuditChecklist(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countAuditChecklistUses(_id)) > 0) {
      throw hrError('CONFLICT', 'Audits use this checklist. Mark it inactive instead.');
    }
    const removed = await AuditChecklists.removeAsync(_id);
    if (removed) await audit(EntityType.HR_AUDIT_CHECKLIST, _id, OperationType.DELETE, user, {});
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

export interface AuditValues {
  title: string;
  auditDate: DateInput;
  auditorPersonId?: string | null;
  jobIds?: string[] | null;
}

async function cleanAudit(values: AuditValues) {
  const auditorPersonId = cleanText(values.auditorPersonId) ?? null;
  if (auditorPersonId && !(await People.findOneAsync(auditorPersonId, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'The auditor was not found.');
  }
  const jobIds = [...new Set((values.jobIds ?? []).filter(Boolean))];
  if ((await Jobs.find({ _id: { $in: jobIds } }).countAsync()) !== jobIds.length) {
    throw hrError('NOT_FOUND', 'One of the jobs was not found.');
  }
  return {
    title: requireText(values.title, 'Title'),
    auditDate: requireHrDate(values.auditDate, 'audit date'),
    auditorPersonId,
    jobIds,
  };
}

/** Plans an audit from an active checklist, copying its items as findings. */
export async function createHrAudit(
  checklistId: string,
  values: AuditValues,
  user: ActingUser
) {
  const clean = await cleanAudit(values);
  return runInTransaction(async () => {
    const checklist = await AuditChecklists.findOneAsync(checklistId);
    if (!checklist) throw hrError('NOT_FOUND', 'That checklist was not found.');
    if (!checklist.isActive) throw hrError('BAD_USER_INPUT', `${checklist.name} is inactive.`);
    const date = new Date();
    const { auditorPersonId, ...rest } = clean;
    const auditNo = await nextHrNumber('AUD', clean.auditDate);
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
    await audit(EntityType.HR_AUDIT, _id, OperationType.CREATE, user, { auditNo, checklistId, ...clean });
    return HrAudits.findOneAsync(_id);
  });
}

export async function updateHrAudit(
  _id: string,
  version: number,
  values: AuditValues,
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
    await audit(EntityType.HR_AUDIT, _id, OperationType.UPDATE, user, clean);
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
  await audit(EntityType.HR_AUDIT, record._id, OperationType.UPDATE, user, auditValues);
  return HrAudits.findOneAsync(record._id);
}

export async function startHrAudit(_id: string, user: ActingUser) {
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
    await audit(EntityType.HR_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.IN_PROGRESS,
    });
    return HrAudits.findOneAsync(_id);
  });
}

/** Records the result of one finding, and the auditor's notes. */
export async function recordAuditFinding(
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

/** Who an automatic check finds, among the people in scope. */
async function runAutoCheck(check: AuditAutoCheckValue, jobIds: string[]) {
  const scope = await getScopePersonIds(jobIds);
  switch (check) {
    case AuditAutoCheck.MANDATORY_COMPETENCE_MISSING: {
      const found = await findMissingMandatoryCompetences(jobIds);
      return {
        personIds: found,
        notes: found.length
          ? `${found.length} of ${scope.length} employees are missing a mandatory competence, or hold it below the required level.`
          : `All ${scope.length} employees hold their job's mandatory competences.`,
      };
    }
    case AuditAutoCheck.COMPETENCE_EXPIRED: {
      const found = await findExpiredCompetences(jobIds);
      return {
        personIds: found,
        notes: found.length
          ? `${found.length} of ${scope.length} employees hold an expired competence their job requires.`
          : 'No required competence has expired.',
      };
    }
    case AuditAutoCheck.DOCUMENT_UNACKNOWLEDGED: {
      const documents = await findUnacknowledgedDocuments(scope);
      const found = [...new Set(documents.flatMap(item => item.personIds))];
      return {
        personIds: found,
        notes: found.length
          ? `${found.length} employees have not acknowledged: ${documents
              .map(item => `${item.documentNo} (${item.personIds.length})`)
              .join(', ')}.`
          : 'Every employee has acknowledged the current revision of the documents that apply to them.',
      };
    }
    case AuditAutoCheck.INDUCTION_OPEN: {
      const found = await findOverdueInductions(scope);
      return {
        personIds: found,
        notes: found.length
          ? `${found.length} employees have an induction still open after 30 days.`
          : 'No induction is overdue.',
      };
    }
    default: {
      const found = await findProbationWithoutAppraisal(0, scope);
      return {
        personIds: found,
        notes: found.length
          ? `${found.length} employees are past the end of their probation without a probation appraisal.`
          : 'Every employee past the end of probation has a probation appraisal.',
      };
    }
  }
}

/**
 * Fills in the automatic findings from the quality records: conforms when
 * nobody is found, a nonconformity otherwise, with who was found. Can be run
 * again; findings with an NCR keep their result.
 */
export async function runAuditAutoChecks(auditId: string, user: ActingUser) {
  const record = await requireAudit(auditId);
  assertInProgress(record);
  const checks = await Promise.all(
    record.findings.map(async finding =>
      finding.autoCheck && !finding.ncrId
        ? { _id: finding._id, ...(await runAutoCheck(finding.autoCheck as AuditAutoCheckValue, record.jobIds)) }
        : null
    )
  );
  const byId = new Map(checks.filter(Boolean).map(check => [check!._id, check!]));
  return runInTransaction(async () => {
    const current = await requireAudit(auditId);
    assertInProgress(current);
    const findings = current.findings.map(finding => {
      const check = byId.get(finding._id);
      if (!check) return finding;
      return {
        ...finding,
        result: check.personIds.length ? AuditFindingResult.NONCONFORM : AuditFindingResult.CONFORM,
        notes: check.notes,
        affectedPersonIds: check.personIds,
      };
    });
    return saveFindings(current, findings, user, {
      autoChecks: [...byId.values()].map(check => ({ _id: check._id, found: check.personIds.length })),
    });
  });
}

/** Raises an NCR from a nonconformity or observation, and links it to the finding. */
export async function raiseNcrFromAuditFinding(
  auditId: string,
  findingId: string,
  values: { severity: string; description?: string | null },
  access: NcrAccess,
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
    const ncr = await createNcr(
      {
        title: `${record.auditNo}: ${finding.title}`,
        source: NcrSource.AUDIT,
        sourceRefId: record._id,
        severity: values.severity,
        description:
          cleanText(values.description) ?? finding.notes ?? `Found in internal audit ${record.auditNo}.`,
        jobId: record.jobIds.length === 1 ? record.jobIds[0] : null,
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

export async function completeHrAudit(_id: string, user: ActingUser) {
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
    await audit(EntityType.HR_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.COMPLETED,
    });
    return HrAudits.findOneAsync(_id);
  });
}

export async function cancelHrAudit(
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
    await audit(EntityType.HR_AUDIT, _id, OperationType.UPDATE, user, {
      status: HrAuditStatus.CANCELLED,
      cancellationReason: reason ?? null,
    });
    return HrAudits.findOneAsync(_id);
  });
}

export interface HrAuditFilter {
  statuses?: string[] | null;
  checklistId?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchHrAudits(filter: HrAuditFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.checklistId) selector.checklistId = filter.checklistId;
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
