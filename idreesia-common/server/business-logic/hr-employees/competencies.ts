import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  COMPETENCY_CATEGORIES,
  MAX_COMPETENCY_LEVEL,
  MIN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Competencies,
  EmployeeCompetences,
  Jobs,
  TrainingCourses,
  type JobRequirement,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { cleanText, requireText, type ActingUser } from '../hr-common/internal';

/*
 * The competency catalogue (Setup → Competencies) and what each job
 * requires from it.
 */

export interface CompetencyValues {
  name: string;
  category: string;
  description?: string | null;
  validityMonths?: number | null;
  isActive: boolean;
}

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

/** A competency level: a whole number from 1 to 4. */
export function requireCompetencyLevel(value: unknown, what = 'The level'): number {
  const level = Number(value);
  if (
    !Number.isInteger(level) ||
    level < MIN_COMPETENCY_LEVEL ||
    level > MAX_COMPETENCY_LEVEL
  ) {
    throw hrError(
      'BAD_USER_INPUT',
      `${what} must be from ${MIN_COMPETENCY_LEVEL} to ${MAX_COMPETENCY_LEVEL}.`
    );
  }
  return level;
}

function cleanCompetency(values: CompetencyValues) {
  if (!(COMPETENCY_CATEGORIES as string[]).includes(values.category)) {
    throw hrError('BAD_USER_INPUT', 'Please choose the category.');
  }
  let validityMonths: number | null = null;
  if (values.validityMonths != null) {
    validityMonths = Number(values.validityMonths);
    if (!Number.isInteger(validityMonths) || validityMonths < 1 || validityMonths > 600) {
      throw hrError('BAD_USER_INPUT', 'Valid for must be a whole number of months.');
    }
  }
  return {
    name: requireText(values.name, 'Name'),
    category: values.category,
    description: cleanText(values.description) ?? null,
    validityMonths,
    isActive: !!values.isActive,
  };
}

// Empty optional fields are unset rather than stored as null.
function splitNulls<T extends Record<string, unknown>>(doc: T) {
  const set: Record<string, unknown> = {};
  const unset: Record<string, ''> = {};
  Object.entries(doc).forEach(([key, value]) => {
    if (value === null || value === undefined) unset[key] = '';
    else set[key] = value;
  });
  return { set, unset };
}

async function assertUniqueName(name: string, exceptId?: string) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const existing = await Competencies.findOneAsync({
    name: { $regex: `^${escaped}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw hrError('CONFLICT', `There is already a competency called ${existing.name}.`);
  }
}

export async function createCompetency(values: CompetencyValues, user: ActingUser) {
  const doc = cleanCompetency(values);
  return runInTransaction(async () => {
    await assertUniqueName(doc.name);
    const date = new Date();
    const { set } = splitNulls(doc);
    const _id = await Competencies.insertAsync({
      ...(set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_COMPETENCY, _id, OperationType.CREATE, user, doc);
    return Competencies.findOneAsync(_id);
  });
}

export async function updateCompetency(
  _id: string,
  values: CompetencyValues,
  user: ActingUser
) {
  const doc = cleanCompetency(values);
  return runInTransaction(async () => {
    if (!(await Competencies.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That competency was not found.');
    }
    await assertUniqueName(doc.name, _id);
    const { set, unset } = splitNulls(doc);
    await Competencies.updateAsync(_id, {
      $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    });
    await audit(EntityType.HR_COMPETENCY, _id, OperationType.UPDATE, user, doc);
    return Competencies.findOneAsync(_id);
  });
}

/** Jobs, courses and employee records that use the competency. */
export async function countCompetencyUses(competencyId: string) {
  const [jobs, courses, records] = await Promise.all([
    Jobs.find({ 'requirements.competencyId': competencyId }).countAsync(),
    TrainingCourses.find({ 'competencies.competencyId': competencyId }).countAsync(),
    EmployeeCompetences.find({ competencyId }).countAsync(),
  ]);
  return jobs + courses + records;
}

/** Removes an unused competency; one in use can only be deactivated. */
export async function removeCompetency(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countCompetencyUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This competency is used by jobs, courses or employee records. Mark it inactive instead.'
      );
    }
    const removed = await Competencies.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_COMPETENCY, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

export interface JobRequirementInput {
  competencyId: string;
  requiredLevel: number;
  isMandatory?: boolean | null;
}

/**
 * Checks a list of competencies with levels: each one exists, appears once,
 * and (for new links) is active. Shared by job requirements and courses.
 */
export async function assertCompetencyLinks(
  competencyIds: string[],
  allowedInactiveIds: string[] = []
) {
  if (new Set(competencyIds).size !== competencyIds.length) {
    throw hrError('BAD_USER_INPUT', 'Each competency can only be listed once.');
  }
  if (!competencyIds.length) return;
  const found = await Competencies.find({ _id: { $in: competencyIds } }).fetchAsync();
  const byId = new Map(found.map(competency => [competency._id, competency]));
  competencyIds.forEach(id => {
    const competency = byId.get(id);
    if (!competency) throw hrError('NOT_FOUND', 'A competency was not found.');
    if (!competency.isActive && !allowedInactiveIds.includes(id)) {
      throw hrError('BAD_USER_INPUT', `${competency.name} is inactive.`);
    }
  });
}

/** Replaces what a job requires. An empty list clears it. */
export async function setJobRequirements(
  jobId: string,
  requirements: JobRequirementInput[],
  responsibilities: string | null | undefined,
  user: ActingUser
) {
  const clean: JobRequirement[] = (requirements ?? []).map(requirement => ({
    competencyId: requireText(requirement.competencyId, 'The competency'),
    requiredLevel: requireCompetencyLevel(requirement.requiredLevel, 'The required level'),
    isMandatory: !!requirement.isMandatory,
  }));
  return runInTransaction(async () => {
    const job = (await Jobs.findOneAsync(jobId)) as
      | { _id: string; requirements?: JobRequirement[] }
      | undefined;
    if (!job) throw hrError('NOT_FOUND', 'That job was not found.');
    // A competency made inactive later can stay on a job that already had it.
    const existingIds = (job.requirements ?? []).map(r => r.competencyId);
    await assertCompetencyLinks(
      clean.map(requirement => requirement.competencyId),
      existingIds
    );
    const text = cleanText(responsibilities);
    await Jobs.updateAsync(jobId, {
      $set: {
        requirements: clean,
        ...(text ? { responsibilities: text } : {}),
        updatedAt: new Date(),
        updatedBy: user._id,
      },
      ...(text ? {} : { $unset: { responsibilities: '' } }),
    });
    await audit(EntityType.HR_JOB, jobId, OperationType.UPDATE, user, {
      requirements: clean,
      responsibilities: text ?? null,
    });
    return Jobs.findOneAsync(jobId);
  });
}
