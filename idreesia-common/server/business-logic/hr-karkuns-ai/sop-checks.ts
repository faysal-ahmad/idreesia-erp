import { differenceInCalendarDays, startOfDay, subMonths } from 'date-fns';

import {
  KARKUN_INDUCTION_OVERDUE_DAYS,
  KARKUN_NCR_SEVERITIES,
  KarkunCompetenceStatus,
  KarkunNcrSeverityNames,
  KarkunTrainingAttendance,
  KarkunTrainingResult,
  KarkunTrainingSessionStatus,
  OPEN_KARKUN_NCR_STATUSES,
  type KarkunNcrSeverityValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunSopCheckParams,
  KarkunSopCheckType,
  KarkunSopCheckTypeNames,
  KarkunSopFindingRefType,
  type KarkunSopCheckTypeValue,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  KarkunDocuments,
  KarkunNcrs,
  KarkunTrainingCourses,
  KarkunTrainingSessions,
  type KarkunSopRuleParams,
} from 'meteor/idreesia-common/server/collections/hr';

import { getKarkunSkillsMatrix } from '../hr-karkuns/karkun-competences';
import {
  findKarkunsWithOverdueInductions,
  findUnacknowledgedKarkunDocuments,
  getKarkunScopePersonIds,
} from '../hr-karkuns/karkun-quality-checks';
import { aiError } from './errors';

/*
 * The catalogue of standard checks a karkun SOP rule can use. Each is
 * deterministic (no AI) and returns what it found as violations; the karkun
 * quality checks (karkun-quality-checks.ts) are reused where they fit. Copied
 * from the HR - Employees checks, never shared.
 *
 * Checks about people are scoped to duties: the karkuns on the teams of those
 * duties, or of every non-mehfil duty when none are given.
 */

export interface SopViolation {
  /** Identifies the violation within its rule, so a finding keeps its state between runs. */
  key: string;
  refType: string;
  refId?: string | null;
  label: string;
  details?: string | null;
}

// ---------------------------------------------------------------------------
// Parameters
// ---------------------------------------------------------------------------

const LIMITS = {
  months: [1, 120],
  days: [1, 3650],
} as const;

function toInteger(value: unknown) {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

const PARAM_LABELS = { months: 'Months', days: 'Days' };

/**
 * A check's parameters, checked and with only the ones it uses. `ruleDocumentId`
 * is the rule's own SOP, the default for "document not acknowledged".
 */
export async function cleanCheckParams(
  checkType: string | null | undefined,
  params: KarkunSopRuleParams | null | undefined,
  ruleDocumentId: string
): Promise<{ checkType: KarkunSopCheckTypeValue; params: KarkunSopRuleParams }> {
  if (!checkType || !(Object.keys(KarkunSopCheckParams) as string[]).includes(checkType)) {
    throw aiError('Choose one of the standard checks.', 'BAD_USER_INPUT');
  }
  const type = checkType as KarkunSopCheckTypeValue;
  const used = new Set(KarkunSopCheckParams[type]);
  const input = params ?? {};
  const clean: KarkunSopRuleParams = {};

  if (used.has('dutyIds') && input.dutyIds?.length) {
    const dutyIds = [...new Set(input.dutyIds.filter(Boolean))];
    const found = await Duties.find(
      { _id: { $in: dutyIds }, isMehfilDuty: { $ne: true } },
      { fields: { _id: 1 } }
    ).countAsync();
    if (found !== dutyIds.length) throw aiError('One of the duties was not found.', 'BAD_USER_INPUT');
    clean.dutyIds = dutyIds;
  }
  if (used.has('documentId')) {
    const documentId = input.documentId || ruleDocumentId;
    if (!(await KarkunDocuments.findOneAsync(documentId, { fields: { _id: 1 } }))) {
      throw aiError('That document was not found.', 'BAD_USER_INPUT');
    }
    clean.documentId = documentId;
  }
  if (used.has('courseId')) {
    if (!input.courseId) throw aiError('Choose the training course.', 'BAD_USER_INPUT');
    if (!(await KarkunTrainingCourses.findOneAsync(input.courseId, { fields: { _id: 1 } }))) {
      throw aiError('That training course was not found.', 'BAD_USER_INPUT');
    }
    clean.courseId = input.courseId;
  }
  (['months', 'days'] as const).forEach(name => {
    if (!used.has(name)) return;
    const value = toInteger(input[name]);
    const [min, max] = LIMITS[name];
    if (value === null || value < min || value > max) {
      throw aiError(`${PARAM_LABELS[name]} must be a whole number from ${min} to ${max}.`, 'BAD_USER_INPUT');
    }
    clean[name] = value;
  });
  if (used.has('severity') && input.severity) {
    if (!(KARKUN_NCR_SEVERITIES as string[]).includes(input.severity)) {
      throw aiError('Choose a valid NCR severity.', 'BAD_USER_INPUT');
    }
    clean.severity = input.severity;
  }
  return { checkType: type, params: clean };
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

/** Each karkun's name, with their father's name, for finding labels. */
async function describePeople(personIds: string[]) {
  const people = (await People.find(
    { _id: { $in: personIds } },
    { fields: { 'sharedData.name': 1, 'sharedData.parentName': 1 } }
  ).fetchAsync()) as Array<{ _id: string; sharedData?: { name?: string; parentName?: string } }>;
  return new Map(
    people.map(person => {
      const name = person.sharedData?.name ?? 'Unknown';
      const parent = person.sharedData?.parentName;
      return [person._id, parent ? `${name} (${parent})` : name];
    })
  );
}

async function personViolations(
  personIds: string[],
  details: (personId: string) => string | null = () => null
): Promise<SopViolation[]> {
  const unique = [...new Set(personIds)];
  const labels = await describePeople(unique);
  return unique
    .map(personId => ({
      key: `person:${personId}`,
      refType: KarkunSopFindingRefType.PERSON,
      refId: personId,
      label: labels.get(personId) ?? 'Unknown',
      details: details(personId),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

async function competenceViolations(dutyIds: string[] | null, mandatoryMissing: boolean) {
  const matrix = await getKarkunSkillsMatrix({ dutyIds });
  const names = new Map(matrix.competencies.map(item => [item._id, item.name as string]));
  const problems = new Map<string, string[]>();
  matrix.rows.forEach(row => {
    const bad = row.cells.filter(cell =>
      mandatoryMissing
        ? cell.isRequired &&
          cell.isMandatory &&
          (cell.status === KarkunCompetenceStatus.MISSING || cell.status === KarkunCompetenceStatus.BELOW_LEVEL)
        : cell.isRequired && cell.status === KarkunCompetenceStatus.EXPIRED
    );
    if (bad.length) problems.set(row.personId, bad.map(cell => names.get(cell.competencyId) ?? 'Unknown'));
  });
  const prefix = mandatoryMissing ? 'Missing or below level' : 'Expired';
  return personViolations([...problems.keys()], id => `${prefix}: ${problems.get(id)?.join(', ')}`);
}

/** Karkuns in scope who haven't attended (and passed, where assessed) the course within `months`. */
async function trainingRefresherViolations(params: KarkunSopRuleParams) {
  const scope = await getKarkunScopePersonIds(params.dutyIds);
  const since = subMonths(startOfDay(new Date()), params.months as number);
  const sessions = await KarkunTrainingSessions.find(
    {
      courseId: params.courseId as string,
      status: KarkunTrainingSessionStatus.COMPLETED,
      completedAt: { $gte: since },
    },
    { fields: { attendees: 1 } }
  ).fetchAsync();
  const trained = new Set<string>();
  sessions.forEach(session =>
    session.attendees.forEach(attendee => {
      if (attendee.attendance === KarkunTrainingAttendance.PRESENT && attendee.result !== KarkunTrainingResult.FAIL) {
        trained.add(attendee.personId);
      }
    })
  );
  const course = await KarkunTrainingCourses.findOneAsync(params.courseId as string, { fields: { title: 1 } });
  return personViolations(
    scope.filter(personId => !trained.has(personId)),
    () => `No ${course?.title ?? 'course'} session in the last ${params.months} months.`
  );
}

/** Open NCRs (of the severity, if given) raised more than `days` ago. Restricted NCRs are left out. */
async function ncrClosureViolations(params: KarkunSopRuleParams): Promise<SopViolation[]> {
  const today = startOfDay(new Date());
  const ncrs = await KarkunNcrs.find(
    {
      status: { $in: OPEN_KARKUN_NCR_STATUSES },
      isRestricted: { $ne: true },
      raisedOn: { $lt: new Date(today.getTime() - (params.days as number) * 24 * 60 * 60 * 1000) },
      ...(params.severity ? { severity: params.severity } : {}),
    },
    { fields: { ncrNo: 1, title: 1, raisedOn: 1, severity: 1 }, sort: { raisedOn: 1 } }
  ).fetchAsync();
  return ncrs.map(ncr => ({
    key: `ncr:${ncr._id}`,
    refType: KarkunSopFindingRefType.NCR,
    refId: ncr._id,
    label: `${ncr.ncrNo}: ${ncr.title}`,
    details: `${KarkunNcrSeverityNames[ncr.severity as KarkunNcrSeverityValue] ?? ncr.severity}, open ${differenceInCalendarDays(today, ncr.raisedOn)} days.`,
  }));
}

/** Runs a standard check. */
export async function runSopCheck(checkType: string, params: KarkunSopRuleParams): Promise<SopViolation[]> {
  const dutyIds = params.dutyIds?.length ? params.dutyIds : null;
  switch (checkType) {
    case KarkunSopCheckType.MISSING_COMPETENCES:
      return competenceViolations(dutyIds, true);
    case KarkunSopCheckType.EXPIRED_COMPETENCES:
      return competenceViolations(dutyIds, false);
    case KarkunSopCheckType.UNACKNOWLEDGED_DOCUMENT: {
      const rows = await findUnacknowledgedKarkunDocuments(dutyIds ? await getKarkunScopePersonIds(dutyIds) : null);
      const row = rows.find(item => item.documentId === params.documentId);
      return personViolations(row?.personIds ?? [], () =>
        row ? `Has not acknowledged ${row.documentNo}.` : null
      );
    }
    case KarkunSopCheckType.OVERDUE_INDUCTIONS:
      return personViolations(
        await findKarkunsWithOverdueInductions(dutyIds ? await getKarkunScopePersonIds(dutyIds) : null),
        () => `Induction still open after ${KARKUN_INDUCTION_OVERDUE_DAYS} days.`
      );
    case KarkunSopCheckType.TRAINING_REFRESHER:
      return trainingRefresherViolations(params);
    case KarkunSopCheckType.NCR_CLOSURE_TIME:
      return ncrClosureViolations(params);
    default:
      throw aiError(`Unknown check: ${checkType}`, 'BAD_USER_INPUT');
  }
}

/** The catalogue, described for the AI that proposes rules. */
export function describeSopChecks() {
  const details: Record<KarkunSopCheckTypeValue, string> = {
    'missing-competences':
      'karkuns on the teams of a duty missing a mandatory competence the duty requires, or holding it below the required level. Params: dutyIds (optional; every duty if empty).',
    'expired-competences':
      'karkuns on the teams of a duty holding an expired competence the duty requires. Params: dutyIds (optional).',
    'unacknowledged-document':
      "karkuns a document applies to who haven't acknowledged its current revision. Params: documentId (optional; this SOP if empty), dutyIds (optional).",
    'overdue-inductions': `karkuns whose induction is still open more than ${KARKUN_INDUCTION_OVERDUE_DAYS} days after it started. Params: dutyIds (optional).`,
    'training-refresher':
      'karkuns on the teams of a duty who have not attended a completed session of a training course in the last N months. Params: courseId (required), months (required, 1-120), dutyIds (optional).',
    'ncr-closure-time':
      'karkun NCRs still open more than N days after they were raised. Params: days (required, 1-3650), severity (optional: minor | major | critical).',
  };
  return (Object.keys(details) as KarkunSopCheckTypeValue[])
    .map(type => `- ${type} (${KarkunSopCheckTypeNames[type]}): ${details[type]}`)
    .join('\n');
}
