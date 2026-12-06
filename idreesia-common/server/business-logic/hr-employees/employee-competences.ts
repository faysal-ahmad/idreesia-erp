import { addDays, addMonths, endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  CompetenceSource,
  CompetenceStatus,
  HrFileOwnerType,
  type CompetenceSourceValue,
  type CompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Competencies,
  EmployeeCompetences,
  Jobs,
  type CompetencyDocument,
  type EmployeeCompetenceDocument,
  type JobRequirement,
} from 'meteor/idreesia-common/server/collections/hr';

import { getHrQmsSettings } from '../admin/system-settings';
import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  parseHrDate,
  requireHrDate,
  type ActingUser,
} from '../hr-common/internal';
import { requireCompetencyLevel } from './competencies';
import { deleteOwnerHrFiles } from './hr-files';

/*
 * The competences employees hold, and where each employee stands against
 * what their job requires.
 *
 * A person may have several records of one competency (it was renewed, or
 * re-assessed); the latest by date is the current one and is what counts.
 * Statuses are worked out when asked for, from the current records, the
 * job's requirements and today's date; they are never stored.
 */

type DateInput = string | number | Date | null | undefined;

export interface CompetenceValues {
  personId: string;
  competencyId: string;
  level: number;
  achievedOn: DateInput;
  /** Given: used as is (e.g. a certificate's own expiry). Blank: worked out. */
  expiresOn?: DateInput;
  remarks?: string | null;
}

export interface CompetenceOrigin {
  source: CompetenceSourceValue;
  trainingSessionId?: string;
}

/** Where a person stands against one competency. */
export interface CompetenceCell {
  competencyId: string;
  isRequired: boolean;
  requiredLevel: number | null;
  isMandatory: boolean;
  /** The current record, if any. */
  recordId: string | null;
  level: number | null;
  expiresOn: Date | null;
  status: CompetenceStatusValue;
}

/** People who are employed now. */
export const CURRENT_EMPLOYEE_SELECTOR = {
  isEmployee: true,
  deletedAt: { $exists: false },
};

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.HR_EMPLOYEE_COMPETENCE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

/** When a record achieved on that date stops being valid, if it ever does. */
export function computeExpiry(
  achievedOn: Date,
  validityMonths?: number | null
): Date | null {
  return validityMonths ? addMonths(achievedOn, validityMonths) : null;
}

async function requireCompetency(competencyId: string) {
  const competency = await Competencies.findOneAsync(competencyId);
  if (!competency) throw hrError('NOT_FOUND', 'That competency was not found.');
  return competency;
}

async function requireRecord(_id: string) {
  const record = await EmployeeCompetences.findOneAsync(_id);
  if (!record) throw hrError('NOT_FOUND', 'That competence record was not found.');
  return record;
}

function cleanDates(
  values: Pick<CompetenceValues, 'achievedOn' | 'expiresOn'>,
  competency: CompetencyDocument
) {
  const achievedOn = requireHrDate(values.achievedOn, 'date it was achieved');
  if (achievedOn > endOfDay(new Date())) {
    throw hrError('BAD_USER_INPUT', 'The date achieved can not be in the future.');
  }
  const expiresOn =
    parseHrDate(values.expiresOn) ?? computeExpiry(achievedOn, competency.validityMonths);
  if (expiresOn && expiresOn <= achievedOn) {
    throw hrError('BAD_USER_INPUT', 'The expiry must be after the date achieved.');
  }
  return { achievedOn, expiresOn };
}

/**
 * Makes the latest record of a person's competency the current one. Call it
 * inside the transaction that changed the records.
 */
async function refreshCurrent(personId: string, competencyId: string) {
  const [latest] = await EmployeeCompetences.find(
    { personId, competencyId },
    { sort: { achievedOn: -1, createdAt: -1 }, limit: 1 }
  ).fetchAsync();
  await EmployeeCompetences.updateAsync(
    { personId, competencyId, isCurrent: true, ...(latest ? { _id: { $ne: latest._id } } : {}) },
    { $set: { isCurrent: false } },
    { multi: true }
  );
  if (latest && !latest.isCurrent) {
    await EmployeeCompetences.updateAsync(latest._id, { $set: { isCurrent: true } });
  }
}

/**
 * Records a competence a person holds. A newer record of the same
 * competency becomes the current one (renewal); an older one is history.
 */
export async function recordCompetence(
  values: CompetenceValues,
  user: ActingUser,
  origin: CompetenceOrigin = { source: CompetenceSource.MANUAL }
) {
  const level = requireCompetencyLevel(values.level);
  return runInTransaction(async () => {
    const person = await People.findOneAsync(
      { _id: values.personId, ...CURRENT_EMPLOYEE_SELECTOR },
      { fields: { _id: 1 } }
    );
    if (!person) {
      throw hrError('BAD_USER_INPUT', 'Competences can only be recorded for current employees.');
    }
    const competency = await requireCompetency(values.competencyId);
    if (!competency.isActive) {
      throw hrError('BAD_USER_INPUT', `${competency.name} is inactive.`);
    }
    const { achievedOn, expiresOn } = cleanDates(values, competency);
    const remarks = cleanText(values.remarks);
    const date = new Date();
    const _id = await EmployeeCompetences.insertAsync({
      personId: values.personId,
      competencyId: values.competencyId,
      level,
      achievedOn,
      ...(expiresOn ? { expiresOn } : {}),
      source: origin.source,
      ...(origin.trainingSessionId ? { trainingSessionId: origin.trainingSessionId } : {}),
      ...(remarks ? { remarks } : {}),
      isCurrent: false,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await refreshCurrent(values.personId, values.competencyId);
    await audit(_id, OperationType.CREATE, user, {
      personId: values.personId,
      competencyId: values.competencyId,
      level,
      achievedOn,
      expiresOn,
      source: origin.source,
      trainingSessionId: origin.trainingSessionId ?? null,
    });
    return EmployeeCompetences.findOneAsync(_id);
  });
}

/**
 * Corrects a record (level, dates, remarks). The change clears its
 * verification, since what was verified is no longer what it says.
 */
export async function updateCompetence(
  _id: string,
  values: Omit<CompetenceValues, 'personId' | 'competencyId'>,
  user: ActingUser
) {
  const level = requireCompetencyLevel(values.level);
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    const competency = await requireCompetency(record.competencyId);
    const { achievedOn, expiresOn } = cleanDates(values, competency);
    const remarks = cleanText(values.remarks);
    const unset: Record<string, ''> = { verifiedAt: '', verifiedBy: '' };
    if (!expiresOn) unset.expiresOn = '';
    if (!remarks) unset.remarks = '';
    await EmployeeCompetences.updateAsync(_id, {
      $set: {
        level,
        achievedOn,
        ...(expiresOn ? { expiresOn } : {}),
        ...(remarks ? { remarks } : {}),
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      $unset: unset,
    });
    await refreshCurrent(record.personId, record.competencyId);
    await audit(_id, OperationType.UPDATE, user, { level, achievedOn, expiresOn, remarks });
    return EmployeeCompetences.findOneAsync(_id);
  });
}

/** Records that HR checked the evidence of a record. */
export async function verifyCompetence(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    if (record.verifiedAt) {
      throw hrError('CONFLICT', 'This record is already verified.');
    }
    const verifiedAt = new Date();
    await EmployeeCompetences.updateAsync(_id, {
      $set: { verifiedAt, verifiedBy: user._id, updatedAt: verifiedAt, updatedBy: user._id },
    });
    await audit(_id, OperationType.UPDATE, user, { verifiedAt });
    return EmployeeCompetences.findOneAsync(_id);
  });
}

/** Deletes a record with its files; an older record becomes current again. */
export async function removeCompetence(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    await EmployeeCompetences.removeAsync(_id);
    await deleteOwnerHrFiles(HrFileOwnerType.COMPETENCE, _id);
    await refreshCurrent(record.personId, record.competencyId);
    await audit(_id, OperationType.DELETE, user, {
      personId: record.personId,
      competencyId: record.competencyId,
    });
    return true;
  });
}

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

const keyOf = (personId: string, competencyId: string) => `${personId}:${competencyId}`;

/** The current records of these people, by person and competency. */
async function loadCurrentRecords(personIds: string[], competencyIds?: string[]) {
  const map = new Map<string, EmployeeCompetenceDocument>();
  if (!personIds.length) return map;
  const records = await EmployeeCompetences.find({
    personId: { $in: personIds },
    isCurrent: true,
    ...(competencyIds ? { competencyId: { $in: competencyIds } } : {}),
  }).fetchAsync();
  records.forEach(record => map.set(keyOf(record.personId, record.competencyId), record));
  return map;
}

/**
 * Where a record stands against a requirement on a day. Missing, expired
 * and below-level come before expiring, which only shows on a record that
 * otherwise meets the requirement.
 */
export function competenceStatusOf(
  requirement: Pick<JobRequirement, 'requiredLevel'> | null,
  record: Pick<EmployeeCompetenceDocument, 'level' | 'expiresOn'> | null | undefined,
  today: Date,
  expiryWarningDays: number
): CompetenceStatusValue {
  if (!requirement) return CompetenceStatus.NOT_REQUIRED;
  if (!record) return CompetenceStatus.MISSING;
  const dayStart = startOfDay(today);
  if (record.expiresOn && record.expiresOn < dayStart) return CompetenceStatus.EXPIRED;
  if (record.level < requirement.requiredLevel) return CompetenceStatus.BELOW_LEVEL;
  if (record.expiresOn && record.expiresOn <= endOfDay(addDays(dayStart, expiryWarningDays))) {
    return CompetenceStatus.EXPIRING;
  }
  return CompetenceStatus.MET;
}

function cellOf(
  competencyId: string,
  requirement: JobRequirement | undefined,
  record: EmployeeCompetenceDocument | undefined,
  today: Date,
  expiryWarningDays: number
): CompetenceCell {
  return {
    competencyId,
    isRequired: !!requirement,
    requiredLevel: requirement?.requiredLevel ?? null,
    isMandatory: !!requirement?.isMandatory,
    recordId: record?._id ?? null,
    level: record?.level ?? null,
    expiresOn: record?.expiresOn ?? null,
    status: competenceStatusOf(requirement ?? null, record, today, expiryWarningDays),
  };
}

/** Requirements of jobs, by job id. */
async function loadJobRequirements(jobIds: string[]) {
  const jobs = (await Jobs.find({ _id: { $in: jobIds } }).fetchAsync()) as Array<{
    _id: string;
    requirements?: JobRequirement[];
  }>;
  return new Map(jobs.map(job => [job._id, job.requirements ?? []]));
}

/**
 * Where a person stands against each requirement of their current job, in
 * the job's order. Empty when they have no job or it requires nothing.
 */
export async function getCompetenceGaps(personId: string): Promise<CompetenceCell[]> {
  const person = (await People.findOneAsync(personId, {
    fields: { employeeData: 1 },
  })) as { employeeData?: { jobId?: string } } | undefined;
  const jobId = person?.employeeData?.jobId;
  if (!jobId) return [];
  const requirements = (await loadJobRequirements([jobId])).get(jobId) ?? [];
  if (!requirements.length) return [];
  const [records, { expiryWarningDays }] = await Promise.all([
    loadCurrentRecords([personId]),
    getHrQmsSettings(),
  ]);
  const today = new Date();
  return requirements.map(requirement =>
    cellOf(
      requirement.competencyId,
      requirement,
      records.get(keyOf(personId, requirement.competencyId)),
      today,
      expiryWarningDays
    )
  );
}

export interface SkillsMatrixRow {
  personId: string;
  jobId: string;
  cells: CompetenceCell[];
}

export interface SkillsMatrix {
  competencies: CompetencyDocument[];
  rows: SkillsMatrixRow[];
}

/**
 * The skills matrix: current employees of the jobs (every job that
 * requires something, when none are given) against the competencies those
 * jobs require. A cell a person's own job doesn't require is not-required,
 * but still shows what they hold.
 */
export async function getSkillsMatrix(
  { jobIds }: { jobIds?: string[] | null } = {}
): Promise<SkillsMatrix> {
  const jobs = (await Jobs.find(
    jobIds?.length
      ? { _id: { $in: jobIds } }
      : { 'requirements.0': { $exists: true } },
    { sort: { name: 1 } }
  ).fetchAsync()) as Array<{ _id: string; requirements?: JobRequirement[] }>;
  if (!jobs.length) return { competencies: [], rows: [] };

  const requirementsByJob = new Map(jobs.map(job => [job._id, job.requirements ?? []]));
  const competencyIds: string[] = [];
  jobs.forEach(job =>
    (job.requirements ?? []).forEach(({ competencyId }) => {
      if (!competencyIds.includes(competencyId)) competencyIds.push(competencyId);
    })
  );
  const [competencyDocs, employees, { expiryWarningDays }] = await Promise.all([
    Competencies.find({ _id: { $in: competencyIds } }).fetchAsync(),
    People.find(
      { ...CURRENT_EMPLOYEE_SELECTOR, 'employeeData.jobId': { $in: [...requirementsByJob.keys()] } },
      { fields: { 'employeeData.jobId': 1 }, sort: { 'sharedData.name': 1 } }
    ).fetchAsync() as unknown as Promise<Array<{ _id: string; employeeData: { jobId: string } }>>,
    getHrQmsSettings(),
  ]);
  const byId = new Map(competencyDocs.map(competency => [competency._id, competency]));
  const competencies = competencyIds
    .map(id => byId.get(id))
    .filter((competency): competency is CompetencyDocument => !!competency);

  const records = await loadCurrentRecords(
    employees.map(employee => employee._id),
    competencyIds
  );
  const today = new Date();
  const rows = employees.map(employee => {
    const { jobId } = employee.employeeData;
    const requirements = requirementsByJob.get(jobId) ?? [];
    return {
      personId: employee._id,
      jobId,
      cells: competencies.map(competency =>
        cellOf(
          competency._id,
          requirements.find(requirement => requirement.competencyId === competency._id),
          records.get(keyOf(employee._id, competency._id)),
          today,
          expiryWarningDays
        )
      ),
    };
  });
  return { competencies, rows };
}

export interface ExpiringCompetencesFilter {
  /** Records expiring within this many days, plus those already expired. */
  withinDays?: number | string | null;
  jobId?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

/** Current records of current employees that have expired or expire soon. */
export async function searchExpiringCompetences(filter: ExpiringCompetencesFilter = {}) {
  const withinDays = Math.max(0, Math.min(3650, Number(filter.withinDays ?? 30) || 0));
  const employees = (await People.find(
    {
      ...CURRENT_EMPLOYEE_SELECTOR,
      ...(filter.jobId ? { 'employeeData.jobId': filter.jobId } : {}),
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const selector = {
    isCurrent: true,
    personId: { $in: employees.map(employee => employee._id) },
    expiresOn: { $lte: endOfDay(addDays(new Date(), withinDays)) },
  };
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    EmployeeCompetences.find(selector, {
      sort: { expiresOn: 1, _id: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    EmployeeCompetences.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/**
 * Where a current record stands today against the person's current job.
 * Older (superseded) records have no status.
 */
export async function getRecordStatus(
  record: EmployeeCompetenceDocument
): Promise<CompetenceStatusValue | null> {
  if (!record.isCurrent) return null;
  const person = (await People.findOneAsync(record.personId, {
    fields: { employeeData: 1 },
  })) as { employeeData?: { jobId?: string } } | undefined;
  const jobId = person?.employeeData?.jobId;
  const requirement = jobId
    ? ((await loadJobRequirements([jobId])).get(jobId) ?? []).find(
        r => r.competencyId === record.competencyId
      )
    : undefined;
  const { expiryWarningDays } = await getHrQmsSettings();
  // A competency the job doesn't require still expires.
  return competenceStatusOf(
    requirement ?? { requiredLevel: 0 },
    record,
    new Date(),
    expiryWarningDays
  );
}
