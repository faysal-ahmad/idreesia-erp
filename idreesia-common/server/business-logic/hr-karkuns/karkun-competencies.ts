import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_COMPETENCY_CATEGORIES,
  MAX_KARKUN_COMPETENCY_LEVEL,
  MIN_KARKUN_COMPETENCY_LEVEL,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Duties,
  KarkunCompetences,
  KarkunCompetencies,
  KarkunTrainingCourses,
  type DutyRequirement,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { cleanText, requireText, type ActingUser } from '../hr-common/internal';

/*
 * The karkun competency catalogue (HR - Karkuns → Setup → Competencies) and
 * what each duty requires from it. Kept apart from the HR - Employees
 * catalogue.
 */

export interface KarkunCompetencyValues {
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
export function requireKarkunCompetencyLevel(value: unknown, what = 'The level'): number {
  const level = Number(value);
  if (
    !Number.isInteger(level) ||
    level < MIN_KARKUN_COMPETENCY_LEVEL ||
    level > MAX_KARKUN_COMPETENCY_LEVEL
  ) {
    throw hrError(
      'BAD_USER_INPUT',
      `${what} must be from ${MIN_KARKUN_COMPETENCY_LEVEL} to ${MAX_KARKUN_COMPETENCY_LEVEL}.`
    );
  }
  return level;
}

function cleanCompetency(values: KarkunCompetencyValues) {
  if (!(KARKUN_COMPETENCY_CATEGORIES as string[]).includes(values.category)) {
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
  const existing = await KarkunCompetencies.findOneAsync({
    name: { $regex: `^${escaped}$`, $options: 'i' },
    ...(exceptId ? { _id: { $ne: exceptId } } : {}),
  });
  if (existing) {
    throw hrError('CONFLICT', `There is already a competency called ${existing.name}.`);
  }
}

export async function createKarkunCompetency(
  values: KarkunCompetencyValues,
  user: ActingUser
) {
  const doc = cleanCompetency(values);
  return runInTransaction(async () => {
    await assertUniqueName(doc.name);
    const date = new Date();
    const { set } = splitNulls(doc);
    const _id = await KarkunCompetencies.insertAsync({
      ...(set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_COMPETENCY, _id, OperationType.CREATE, user, doc);
    return KarkunCompetencies.findOneAsync(_id);
  });
}

export async function updateKarkunCompetency(
  _id: string,
  values: KarkunCompetencyValues,
  user: ActingUser
) {
  const doc = cleanCompetency(values);
  return runInTransaction(async () => {
    if (!(await KarkunCompetencies.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That competency was not found.');
    }
    await assertUniqueName(doc.name, _id);
    const { set, unset } = splitNulls(doc);
    await KarkunCompetencies.updateAsync(_id, {
      $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    });
    await audit(EntityType.HR_KARKUN_COMPETENCY, _id, OperationType.UPDATE, user, doc);
    return KarkunCompetencies.findOneAsync(_id);
  });
}

/** Duties, courses and karkun records that use the competency. */
export async function countKarkunCompetencyUses(competencyId: string) {
  const [duties, courses, records] = await Promise.all([
    Duties.find({ 'requirements.competencyId': competencyId }).countAsync(),
    KarkunTrainingCourses.find({ 'competencies.competencyId': competencyId }).countAsync(),
    KarkunCompetences.find({ competencyId }).countAsync(),
  ]);
  return duties + courses + records;
}

/** Removes an unused competency; one in use can only be deactivated. */
export async function removeKarkunCompetency(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countKarkunCompetencyUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This competency is used by duties, courses or karkun records. Mark it inactive instead.'
      );
    }
    const removed = await KarkunCompetencies.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_KARKUN_COMPETENCY, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

/**
 * Checks a list of competencies with levels: each one exists, appears once,
 * and (for new links) is active. Shared by duty requirements and courses.
 */
export async function assertKarkunCompetencyLinks(
  competencyIds: string[],
  allowedInactiveIds: string[] = []
) {
  if (new Set(competencyIds).size !== competencyIds.length) {
    throw hrError('BAD_USER_INPUT', 'Each competency can only be listed once.');
  }
  if (!competencyIds.length) return;
  const found = await KarkunCompetencies.find({ _id: { $in: competencyIds } }).fetchAsync();
  const byId = new Map(found.map(competency => [competency._id, competency]));
  competencyIds.forEach(id => {
    const competency = byId.get(id);
    if (!competency) throw hrError('NOT_FOUND', 'A competency was not found.');
    if (!competency.isActive && !allowedInactiveIds.includes(id)) {
      throw hrError('BAD_USER_INPUT', `${competency.name} is inactive.`);
    }
  });
}

export interface DutyRequirementInput {
  competencyId: string;
  requiredLevel: number;
  isMandatory?: boolean | null;
}

/** Replaces what a duty requires of its karkuns. An empty list clears it. */
export async function setDutyRequirements(
  dutyId: string,
  requirements: DutyRequirementInput[],
  user: ActingUser
) {
  const clean: DutyRequirement[] = (requirements ?? []).map(requirement => ({
    competencyId: requireText(requirement.competencyId, 'The competency'),
    requiredLevel: requireKarkunCompetencyLevel(
      requirement.requiredLevel,
      'The required level'
    ),
    isMandatory: !!requirement.isMandatory,
  }));
  return runInTransaction(async () => {
    const duty = (await Duties.findOneAsync(dutyId)) as
      | { _id: string; isMehfilDuty?: boolean; requirements?: DutyRequirement[] }
      | undefined;
    if (!duty || duty.isMehfilDuty) throw hrError('NOT_FOUND', 'That duty was not found.');
    // A competency made inactive later can stay on a duty that already had it.
    const existingIds = (duty.requirements ?? []).map(r => r.competencyId);
    await assertKarkunCompetencyLinks(
      clean.map(requirement => requirement.competencyId),
      existingIds
    );
    await Duties.updateAsync(dutyId, {
      $set: { requirements: clean, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_DUTY, dutyId, OperationType.UPDATE, user, {
      requirements: clean,
    });
    return Duties.findOneAsync(dutyId);
  });
}
