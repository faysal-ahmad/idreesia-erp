import { addDays, addMonths, endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_ROSTER_WARNING_STATUSES,
  KarkunCompetenceSource,
  KarkunCompetenceStatus,
  KarkunFileOwnerType,
  type KarkunCompetenceSourceValue,
  type KarkunCompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunCompetences,
  KarkunCompetencies,
  Teams,
  type DutyRequirement,
  type KarkunCompetenceDocument,
  type KarkunCompetencyDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { getHrKarkunQmsSettings } from '../admin/system-settings';
import { createAuditLog } from '../common/audit-logs';
import { hrError } from '../hr-common/errors';
import { HR_KARKUN_SELECTOR } from '../hr-common/hr-person-roles';
import {
  cleanText,
  parseHrDate,
  requireHrDate,
  type ActingUser,
} from '../hr-common/internal';
import { requireKarkunCompetencyLevel } from './karkun-competencies';
import { deleteOwnerKarkunFiles } from './karkun-files';

/*
 * The competences karkuns hold, and where each karkun stands against what
 * their duties require. A karkun's duties are the duties of the teams they
 * are a member of; a competency more than one of them requires counts at the
 * highest level asked for, and is mandatory if any of them says so.
 *
 * A karkun may have several records of one competency (it was renewed, or
 * re-assessed); the latest by date is the current one and is what counts.
 * Statuses are worked out when asked for, never stored.
 */

type DateInput = string | number | Date | null | undefined;

export interface KarkunCompetenceValues {
  personId: string;
  competencyId: string;
  level: number;
  achievedOn: DateInput;
  /** Given: used as is (e.g. a certificate's own expiry). Blank: worked out. */
  expiresOn?: DateInput;
  remarks?: string | null;
}

export interface KarkunCompetenceOrigin {
  source: KarkunCompetenceSourceValue;
  trainingSessionId?: string;
}

/** What a karkun's duties ask of one competency, merged across the duties. */
export interface MergedRequirement {
  competencyId: string;
  requiredLevel: number;
  isMandatory: boolean;
  /** The duties that require it. */
  dutyIds: string[];
}

/** Where a karkun stands against one competency. */
export interface KarkunCompetenceCell {
  competencyId: string;
  isRequired: boolean;
  requiredLevel: number | null;
  isMandatory: boolean;
  dutyIds: string[];
  /** The current record, if any. */
  recordId: string | null;
  level: number | null;
  expiresOn: Date | null;
  status: KarkunCompetenceStatusValue;
}

/** Karkuns still on record (not deleted). */
export const CURRENT_KARKUN_SELECTOR = {
  ...HR_KARKUN_SELECTOR,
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
    entityType: EntityType.HR_KARKUN_COMPETENCE,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

/** When a record achieved on that date stops being valid, if it ever does. */
export function computeKarkunExpiry(
  achievedOn: Date,
  validityMonths?: number | null
): Date | null {
  return validityMonths ? addMonths(achievedOn, validityMonths) : null;
}

async function requireCompetency(competencyId: string) {
  const competency = await KarkunCompetencies.findOneAsync(competencyId);
  if (!competency) throw hrError('NOT_FOUND', 'That competency was not found.');
  return competency;
}

async function requireRecord(_id: string) {
  const record = await KarkunCompetences.findOneAsync(_id);
  if (!record) throw hrError('NOT_FOUND', 'That competence record was not found.');
  return record;
}

function cleanDates(
  values: Pick<KarkunCompetenceValues, 'achievedOn' | 'expiresOn'>,
  competency: KarkunCompetencyDocument
) {
  const achievedOn = requireHrDate(values.achievedOn, 'date it was achieved');
  if (achievedOn > endOfDay(new Date())) {
    throw hrError('BAD_USER_INPUT', 'The date achieved can not be in the future.');
  }
  const expiresOn =
    parseHrDate(values.expiresOn) ??
    computeKarkunExpiry(achievedOn, competency.validityMonths);
  if (expiresOn && expiresOn <= achievedOn) {
    throw hrError('BAD_USER_INPUT', 'The expiry must be after the date achieved.');
  }
  return { achievedOn, expiresOn };
}

/**
 * Makes the latest record of a karkun's competency the current one. Call it
 * inside the transaction that changed the records.
 */
async function refreshCurrent(personId: string, competencyId: string) {
  const [latest] = await KarkunCompetences.find(
    { personId, competencyId },
    { sort: { achievedOn: -1, createdAt: -1 }, limit: 1 }
  ).fetchAsync();
  await KarkunCompetences.updateAsync(
    {
      personId,
      competencyId,
      isCurrent: true,
      ...(latest ? { _id: { $ne: latest._id } } : {}),
    },
    { $set: { isCurrent: false } },
    { multi: true }
  );
  if (latest && !latest.isCurrent) {
    await KarkunCompetences.updateAsync(latest._id, { $set: { isCurrent: true } });
  }
}

/**
 * Records a competence a karkun holds. A newer record of the same
 * competency becomes the current one (renewal); an older one is history.
 */
export async function recordKarkunCompetence(
  values: KarkunCompetenceValues,
  user: ActingUser,
  origin: KarkunCompetenceOrigin = { source: KarkunCompetenceSource.MANUAL }
) {
  const level = requireKarkunCompetencyLevel(values.level);
  return runInTransaction(async () => {
    const person = await People.findOneAsync(
      { _id: values.personId, ...CURRENT_KARKUN_SELECTOR },
      { fields: { _id: 1 } }
    );
    if (!person) {
      throw hrError('BAD_USER_INPUT', 'Competences can only be recorded for karkuns.');
    }
    const competency = await requireCompetency(values.competencyId);
    if (!competency.isActive) {
      throw hrError('BAD_USER_INPUT', `${competency.name} is inactive.`);
    }
    const { achievedOn, expiresOn } = cleanDates(values, competency);
    const remarks = cleanText(values.remarks);
    const date = new Date();
    const _id = await KarkunCompetences.insertAsync({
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
    return KarkunCompetences.findOneAsync(_id);
  });
}

/**
 * Corrects a record (level, dates, remarks). The change clears its
 * verification, since what was verified is no longer what it says.
 */
export async function updateKarkunCompetence(
  _id: string,
  values: Omit<KarkunCompetenceValues, 'personId' | 'competencyId'>,
  user: ActingUser
) {
  const level = requireKarkunCompetencyLevel(values.level);
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    const competency = await requireCompetency(record.competencyId);
    const { achievedOn, expiresOn } = cleanDates(values, competency);
    const remarks = cleanText(values.remarks);
    const unset: Record<string, ''> = { verifiedAt: '', verifiedBy: '' };
    if (!expiresOn) unset.expiresOn = '';
    if (!remarks) unset.remarks = '';
    await KarkunCompetences.updateAsync(_id, {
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
    return KarkunCompetences.findOneAsync(_id);
  });
}

/** Records that HR checked the evidence of a record. */
export async function verifyKarkunCompetence(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    if (record.verifiedAt) {
      throw hrError('CONFLICT', 'This record is already verified.');
    }
    const verifiedAt = new Date();
    await KarkunCompetences.updateAsync(_id, {
      $set: { verifiedAt, verifiedBy: user._id, updatedAt: verifiedAt, updatedBy: user._id },
    });
    await audit(_id, OperationType.UPDATE, user, { verifiedAt });
    return KarkunCompetences.findOneAsync(_id);
  });
}

/** Deletes a record with its files; an older record becomes current again. */
export async function removeKarkunCompetence(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireRecord(_id);
    await KarkunCompetences.removeAsync(_id);
    await deleteOwnerKarkunFiles(KarkunFileOwnerType.COMPETENCE, _id);
    await refreshCurrent(record.personId, record.competencyId);
    await audit(_id, OperationType.DELETE, user, {
      personId: record.personId,
      competencyId: record.competencyId,
    });
    return true;
  });
}

// ---------------------------------------------------------------------------
// Duties and their requirements
// ---------------------------------------------------------------------------

interface DutyWithRequirements {
  _id: string;
  name?: string;
  requirements?: DutyRequirement[];
}

/** The duties each karkun serves on: the duties of their teams. */
export async function loadKarkunDutyIds(personIds: string[]) {
  const map = new Map<string, string[]>();
  if (!personIds.length) return map;
  const teams = (await Teams.find(
    { 'members.karkunId': { $in: personIds } },
    { fields: { dutyId: 1, members: 1 } }
  ).fetchAsync()) as Array<{ dutyId: string; members?: Array<{ karkunId: string }> }>;
  const wanted = new Set(personIds);
  teams.forEach(team => {
    (team.members ?? []).forEach(({ karkunId }) => {
      if (!wanted.has(karkunId)) return;
      const dutyIds = map.get(karkunId) ?? [];
      if (!dutyIds.includes(team.dutyId)) dutyIds.push(team.dutyId);
      map.set(karkunId, dutyIds);
    });
  });
  return map;
}

/** Duties by id, with their requirements. */
async function loadDuties(dutyIds: string[]) {
  if (!dutyIds.length) return new Map<string, DutyWithRequirements>();
  const duties = (await Duties.find(
    { _id: { $in: dutyIds } },
    { fields: { name: 1, requirements: 1 } }
  ).fetchAsync()) as unknown as DutyWithRequirements[];
  return new Map(duties.map(duty => [duty._id, duty]));
}

/**
 * Merges what several duties require: one entry per competency, at the
 * highest level any of them asks for, mandatory if any says so. Keeps the
 * order the duties list them in.
 */
export function mergeDutyRequirements(duties: DutyWithRequirements[]) {
  const merged = new Map<string, MergedRequirement>();
  duties.forEach(duty =>
    (duty.requirements ?? []).forEach(requirement => {
      const existing = merged.get(requirement.competencyId);
      if (existing) {
        existing.requiredLevel = Math.max(existing.requiredLevel, requirement.requiredLevel);
        existing.isMandatory = existing.isMandatory || requirement.isMandatory;
        if (!existing.dutyIds.includes(duty._id)) existing.dutyIds.push(duty._id);
      } else {
        merged.set(requirement.competencyId, {
          competencyId: requirement.competencyId,
          requiredLevel: requirement.requiredLevel,
          isMandatory: requirement.isMandatory,
          dutyIds: [duty._id],
        });
      }
    })
  );
  return merged;
}

// ---------------------------------------------------------------------------
// Statuses
// ---------------------------------------------------------------------------

const keyOf = (personId: string, competencyId: string) => `${personId}:${competencyId}`;

/** The current records of these karkuns, by person and competency. */
async function loadCurrentRecords(personIds: string[], competencyIds?: string[]) {
  const map = new Map<string, KarkunCompetenceDocument>();
  if (!personIds.length) return map;
  const records = await KarkunCompetences.find({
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
export function karkunCompetenceStatusOf(
  requirement: { requiredLevel: number } | null,
  record: Pick<KarkunCompetenceDocument, 'level' | 'expiresOn'> | null | undefined,
  today: Date,
  expiryWarningDays: number
): KarkunCompetenceStatusValue {
  if (!requirement) return KarkunCompetenceStatus.NOT_REQUIRED;
  if (!record) return KarkunCompetenceStatus.MISSING;
  const dayStart = startOfDay(today);
  if (record.expiresOn && record.expiresOn < dayStart) return KarkunCompetenceStatus.EXPIRED;
  if (record.level < requirement.requiredLevel) return KarkunCompetenceStatus.BELOW_LEVEL;
  if (
    record.expiresOn &&
    record.expiresOn <= endOfDay(addDays(dayStart, expiryWarningDays))
  ) {
    return KarkunCompetenceStatus.EXPIRING;
  }
  return KarkunCompetenceStatus.MET;
}

function cellOf(
  competencyId: string,
  requirement: MergedRequirement | undefined,
  record: KarkunCompetenceDocument | undefined,
  today: Date,
  expiryWarningDays: number
): KarkunCompetenceCell {
  return {
    competencyId,
    isRequired: !!requirement,
    requiredLevel: requirement?.requiredLevel ?? null,
    isMandatory: !!requirement?.isMandatory,
    dutyIds: requirement?.dutyIds ?? [],
    recordId: record?._id ?? null,
    level: record?.level ?? null,
    expiresOn: record?.expiresOn ?? null,
    status: karkunCompetenceStatusOf(requirement ?? null, record, today, expiryWarningDays),
  };
}

/** What a karkun's duties require of them, merged. */
async function loadKarkunRequirements(personId: string) {
  const dutyIds = (await loadKarkunDutyIds([personId])).get(personId) ?? [];
  const duties = await loadDuties(dutyIds);
  return mergeDutyRequirements(
    dutyIds.map(id => duties.get(id)).filter((duty): duty is DutyWithRequirements => !!duty)
  );
}

/**
 * Where a karkun stands against each requirement of their duties. Empty
 * when they are on no team, or their duties require nothing.
 */
export async function getKarkunCompetenceGaps(
  personId: string
): Promise<KarkunCompetenceCell[]> {
  const requirements = await loadKarkunRequirements(personId);
  if (!requirements.size) return [];
  const [records, { expiryWarningDays }] = await Promise.all([
    loadCurrentRecords([personId]),
    getHrKarkunQmsSettings(),
  ]);
  const today = new Date();
  return [...requirements.values()].map(requirement =>
    cellOf(
      requirement.competencyId,
      requirement,
      records.get(keyOf(personId, requirement.competencyId)),
      today,
      expiryWarningDays
    )
  );
}

export interface KarkunSkillsMatrixRow {
  personId: string;
  /** The karkun's duties among those the matrix covers. */
  dutyIds: string[];
  cells: KarkunCompetenceCell[];
}

export interface KarkunSkillsMatrix {
  competencies: KarkunCompetencyDocument[];
  rows: KarkunSkillsMatrixRow[];
}

/**
 * The karkun skills matrix: the karkuns on the teams of the duties (every
 * duty that requires something, when none are given; only one team's, when
 * a team is given) against the competencies those duties require. A cell
 * none of a karkun's own duties require is not-required, but still shows
 * what they hold.
 */
export async function getKarkunSkillsMatrix(
  { dutyIds, teamId }: { dutyIds?: string[] | null; teamId?: string | null } = {}
): Promise<KarkunSkillsMatrix> {
  const duties = (await Duties.find(
    dutyIds?.length
      ? { _id: { $in: dutyIds } }
      : { isMehfilDuty: { $ne: true }, 'requirements.0': { $exists: true } },
    { fields: { name: 1, requirements: 1 }, sort: { name: 1 } }
  ).fetchAsync()) as unknown as DutyWithRequirements[];
  if (!duties.length) return { competencies: [], rows: [] };
  const dutiesById = new Map(duties.map(duty => [duty._id, duty]));

  const competencyIds = [...mergeDutyRequirements(duties).keys()];
  const teams = (await Teams.find(
    {
      dutyId: { $in: [...dutiesById.keys()] },
      ...(teamId ? { _id: teamId } : {}),
    },
    { fields: { dutyId: 1, members: 1 } }
  ).fetchAsync()) as Array<{ dutyId: string; members?: Array<{ karkunId: string }> }>;
  const dutiesByKarkun = new Map<string, string[]>();
  teams.forEach(team =>
    (team.members ?? []).forEach(({ karkunId }) => {
      const ids = dutiesByKarkun.get(karkunId) ?? [];
      if (!ids.includes(team.dutyId)) ids.push(team.dutyId);
      dutiesByKarkun.set(karkunId, ids);
    })
  );

  const [competencyDocs, karkuns, { expiryWarningDays }] = await Promise.all([
    KarkunCompetencies.find({ _id: { $in: competencyIds } }).fetchAsync(),
    People.find(
      { ...CURRENT_KARKUN_SELECTOR, _id: { $in: [...dutiesByKarkun.keys()] } },
      { fields: { _id: 1 }, sort: { 'sharedData.name': 1 } }
    ).fetchAsync() as unknown as Promise<Array<{ _id: string }>>,
    getHrKarkunQmsSettings(),
  ]);
  const byId = new Map(competencyDocs.map(competency => [competency._id, competency]));
  const competencies = competencyIds
    .map(id => byId.get(id))
    .filter((competency): competency is KarkunCompetencyDocument => !!competency);

  const records = await loadCurrentRecords(
    karkuns.map(karkun => karkun._id),
    competencyIds
  );
  const today = new Date();
  const rows = karkuns.map(karkun => {
    const ownDutyIds = dutiesByKarkun.get(karkun._id) ?? [];
    const requirements = mergeDutyRequirements(
      ownDutyIds
        .map(id => dutiesById.get(id))
        .filter((duty): duty is DutyWithRequirements => !!duty)
    );
    return {
      personId: karkun._id,
      dutyIds: ownDutyIds,
      cells: competencies.map(competency =>
        cellOf(
          competency._id,
          requirements.get(competency._id),
          records.get(keyOf(karkun._id, competency._id)),
          today,
          expiryWarningDays
        )
      ),
    };
  });
  return { competencies, rows };
}

/** The karkuns on the teams of a duty. */
async function karkunIdsOfDuty(dutyId: string) {
  const teams = (await Teams.find(
    { dutyId },
    { fields: { members: 1 } }
  ).fetchAsync()) as Array<{ members?: Array<{ karkunId: string }> }>;
  return [...new Set(teams.flatMap(team => (team.members ?? []).map(m => m.karkunId)))];
}

export interface KarkunExpiringCompetencesFilter {
  /** Records expiring within this many days, plus those already expired. */
  withinDays?: number | string | null;
  dutyId?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

/** Current records of karkuns (of the duty, when given) expired or expiring soon. */
export async function searchKarkunExpiringCompetences(
  filter: KarkunExpiringCompetencesFilter = {}
) {
  const withinDays = Math.max(0, Math.min(3650, Number(filter.withinDays ?? 30) || 0));
  const karkuns = (await People.find(
    {
      ...CURRENT_KARKUN_SELECTOR,
      ...(filter.dutyId ? { _id: { $in: await karkunIdsOfDuty(filter.dutyId) } } : {}),
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const selector = {
    isCurrent: true,
    personId: { $in: karkuns.map(karkun => karkun._id) },
    expiresOn: { $lte: endOfDay(addDays(new Date(), withinDays)) },
  };
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    KarkunCompetences.find(selector, {
      sort: { expiresOn: 1, _id: 1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    KarkunCompetences.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/**
 * Where a current record stands today against the karkun's duties. Older
 * (superseded) records have no status.
 */
export async function getKarkunRecordStatus(
  record: KarkunCompetenceDocument
): Promise<KarkunCompetenceStatusValue | null> {
  if (!record.isCurrent) return null;
  const requirement = (await loadKarkunRequirements(record.personId)).get(
    record.competencyId
  );
  const { expiryWarningDays } = await getHrKarkunQmsSettings();
  // A competency no duty requires still expires.
  return karkunCompetenceStatusOf(
    requirement ?? { requiredLevel: 0 },
    record,
    new Date(),
    expiryWarningDays
  );
}

export interface DutyCompetenceIssue {
  competencyId: string;
  requiredLevel: number;
  level: number | null;
  expiresOn: Date | null;
  status: KarkunCompetenceStatusValue;
}

export interface DutyCompetenceWarning {
  karkunId: string;
  issues: DutyCompetenceIssue[];
}

/**
 * The duty roster's warnings: for each of the karkuns, the duty's mandatory
 * requirements they don't meet (missing, below the level, or expired).
 * Karkuns with nothing to warn about are left out. Warnings never stop a
 * karkun being planned.
 */
export async function getDutyCompetenceWarnings(
  dutyId: string,
  karkunIds: string[]
): Promise<DutyCompetenceWarning[]> {
  const ids = [...new Set((karkunIds ?? []).filter(Boolean))];
  if (!ids.length) return [];
  const duty = (await Duties.findOneAsync(dutyId, {
    fields: { requirements: 1 },
  })) as DutyWithRequirements | undefined;
  const mandatory = (duty?.requirements ?? []).filter(r => r.isMandatory);
  if (!mandatory.length) return [];
  const [records, { expiryWarningDays }] = await Promise.all([
    loadCurrentRecords(
      ids,
      mandatory.map(r => r.competencyId)
    ),
    getHrKarkunQmsSettings(),
  ]);
  const today = new Date();
  return ids
    .map(karkunId => ({
      karkunId,
      issues: mandatory
        .map(requirement => {
          const record = records.get(keyOf(karkunId, requirement.competencyId));
          return {
            competencyId: requirement.competencyId,
            requiredLevel: requirement.requiredLevel,
            level: record?.level ?? null,
            expiresOn: record?.expiresOn ?? null,
            status: karkunCompetenceStatusOf(requirement, record, today, expiryWarningDays),
          };
        })
        .filter(issue => KARKUN_ROSTER_WARNING_STATUSES.includes(issue.status)),
    }))
    .filter(warning => warning.issues.length > 0);
}
