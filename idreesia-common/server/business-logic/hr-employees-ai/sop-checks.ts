import { differenceInCalendarDays, startOfDay, subMonths } from 'date-fns';

import {
  CompetenceStatus,
  NCR_SEVERITIES,
  NcrSeverityNames,
  OPEN_NCR_STATUSES,
  TrainingAttendance,
  TrainingResult,
  TrainingSessionStatus,
  type NcrSeverityValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  SopCheckParams,
  SopCheckType,
  SopCheckTypeNames,
  SopFindingRefType,
  type SopCheckTypeValue,
} from 'meteor/idreesia-common/constants/hr/sop-rules';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  HrDocuments,
  Jobs,
  Ncrs,
  TrainingCourses,
  TrainingSessions,
  type SopRuleParams,
} from 'meteor/idreesia-common/server/collections/hr';

import { getSkillsMatrix } from '../hr-employees/employee-competences';
import {
  findOverdueInductions,
  findProbationWithoutAppraisal,
  findUnacknowledgedDocuments,
  getScopePersonIds,
} from '../hr-employees/quality-checks';
import { aiError } from './errors';

/*
 * The catalogue of standard checks an SOP rule can use. Each is deterministic
 * (no AI) and returns what it found as violations; the existing quality checks
 * (quality-checks.ts) are reused where they fit.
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
  withinDays: [0, 365],
} as const;

function toInteger(value: unknown) {
  if (typeof value === 'number' && Number.isInteger(value)) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) return Number(value.trim());
  return null;
}

const PARAM_LABELS = { months: 'Months', days: 'Days', withinDays: 'Days before probation ends' };

/**
 * A check's parameters, checked and with only the ones it uses. `ruleDocumentId`
 * is the rule's own SOP, the default for "document not acknowledged".
 */
export async function cleanCheckParams(
  checkType: string | null | undefined,
  params: SopRuleParams | null | undefined,
  ruleDocumentId: string
): Promise<{ checkType: SopCheckTypeValue; params: SopRuleParams }> {
  if (!checkType || !(Object.keys(SopCheckParams) as string[]).includes(checkType)) {
    throw aiError('Choose one of the standard checks.', 'BAD_USER_INPUT');
  }
  const type = checkType as SopCheckTypeValue;
  const used = new Set(SopCheckParams[type]);
  const input = params ?? {};
  const clean: SopRuleParams = {};

  if (used.has('jobIds') && input.jobIds?.length) {
    const jobIds = [...new Set(input.jobIds.filter(Boolean))];
    const found = await Jobs.find({ _id: { $in: jobIds } }, { fields: { _id: 1 } }).countAsync();
    if (found !== jobIds.length) throw aiError('One of the jobs was not found.', 'BAD_USER_INPUT');
    clean.jobIds = jobIds;
  }
  if (used.has('documentId')) {
    const documentId = input.documentId || ruleDocumentId;
    if (!(await HrDocuments.findOneAsync(documentId, { fields: { _id: 1 } }))) {
      throw aiError('That document was not found.', 'BAD_USER_INPUT');
    }
    clean.documentId = documentId;
  }
  if (used.has('courseId')) {
    if (!input.courseId) throw aiError('Choose the training course.', 'BAD_USER_INPUT');
    if (!(await TrainingCourses.findOneAsync(input.courseId, { fields: { _id: 1 } }))) {
      throw aiError('That training course was not found.', 'BAD_USER_INPUT');
    }
    clean.courseId = input.courseId;
  }
  (['months', 'days', 'withinDays'] as const).forEach(name => {
    if (!used.has(name)) return;
    const value = toInteger(input[name]);
    const [min, max] = LIMITS[name];
    if (value === null || value < min || value > max) {
      throw aiError(`${PARAM_LABELS[name]} must be a whole number from ${min} to ${max}.`, 'BAD_USER_INPUT');
    }
    clean[name] = value;
  });
  if (used.has('severity') && input.severity) {
    if (!(NCR_SEVERITIES as string[]).includes(input.severity)) {
      throw aiError('Choose a valid NCR severity.', 'BAD_USER_INPUT');
    }
    clean.severity = input.severity;
  }
  return { checkType: type, params: clean };
}

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

/** Name and job of each person, for finding labels. */
async function describePeople(personIds: string[]) {
  const people = (await People.find(
    { _id: { $in: personIds } },
    { fields: { 'sharedData.name': 1, 'employeeData.jobId': 1 } }
  ).fetchAsync()) as Array<{ _id: string; sharedData?: { name?: string }; employeeData?: { jobId?: string } }>;
  const jobIds = [...new Set(people.map(person => person.employeeData?.jobId).filter(Boolean))] as string[];
  const jobs = await Jobs.find({ _id: { $in: jobIds } }, { fields: { name: 1 } }).fetchAsync();
  const jobNames = new Map(jobs.map(job => [job._id, job.name as string]));
  return new Map(
    people.map(person => {
      const job = person.employeeData?.jobId ? jobNames.get(person.employeeData.jobId) : null;
      const name = person.sharedData?.name ?? 'Unknown';
      return [person._id, job ? `${name} (${job})` : name];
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
      refType: SopFindingRefType.PERSON,
      refId: personId,
      label: labels.get(personId) ?? 'Unknown',
      details: details(personId),
    }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

async function competenceViolations(jobIds: string[] | null, mandatoryMissing: boolean) {
  const matrix = await getSkillsMatrix({ jobIds });
  const names = new Map(matrix.competencies.map(item => [item._id, item.name as string]));
  const problems = new Map<string, string[]>();
  matrix.rows.forEach(row => {
    const bad = row.cells.filter(cell =>
      mandatoryMissing
        ? cell.isRequired &&
          cell.isMandatory &&
          (cell.status === CompetenceStatus.MISSING || cell.status === CompetenceStatus.BELOW_LEVEL)
        : cell.isRequired && cell.status === CompetenceStatus.EXPIRED
    );
    if (bad.length) problems.set(row.personId, bad.map(cell => names.get(cell.competencyId) ?? 'Unknown'));
  });
  const prefix = mandatoryMissing ? 'Missing or below level' : 'Expired';
  return personViolations([...problems.keys()], id => `${prefix}: ${problems.get(id)?.join(', ')}`);
}

/** People in scope who haven't attended (and passed, where assessed) the course within `months`. */
async function trainingRefresherViolations(params: SopRuleParams) {
  const scope = await getScopePersonIds(params.jobIds);
  const since = subMonths(startOfDay(new Date()), params.months as number);
  const sessions = await TrainingSessions.find(
    {
      courseId: params.courseId as string,
      status: TrainingSessionStatus.COMPLETED,
      completedAt: { $gte: since },
    },
    { fields: { attendees: 1 } }
  ).fetchAsync();
  const trained = new Set<string>();
  sessions.forEach(session =>
    session.attendees.forEach(attendee => {
      if (attendee.attendance === TrainingAttendance.PRESENT && attendee.result !== TrainingResult.FAIL) {
        trained.add(attendee.personId);
      }
    })
  );
  const course = await TrainingCourses.findOneAsync(params.courseId as string, { fields: { title: 1 } });
  return personViolations(
    scope.filter(personId => !trained.has(personId)),
    () => `No ${course?.title ?? 'course'} session in the last ${params.months} months.`
  );
}

/** Open NCRs (of the severity, if given) raised more than `days` ago. Restricted NCRs are left out. */
async function ncrClosureViolations(params: SopRuleParams): Promise<SopViolation[]> {
  const today = startOfDay(new Date());
  const ncrs = await Ncrs.find(
    {
      status: { $in: OPEN_NCR_STATUSES },
      isRestricted: { $ne: true },
      raisedOn: { $lt: new Date(today.getTime() - (params.days as number) * 24 * 60 * 60 * 1000) },
      ...(params.severity ? { severity: params.severity } : {}),
    },
    { fields: { ncrNo: 1, title: 1, raisedOn: 1, severity: 1 }, sort: { raisedOn: 1 } }
  ).fetchAsync();
  return ncrs.map(ncr => ({
    key: `ncr:${ncr._id}`,
    refType: SopFindingRefType.NCR,
    refId: ncr._id,
    label: `${ncr.ncrNo}: ${ncr.title}`,
    details: `${NcrSeverityNames[ncr.severity as NcrSeverityValue] ?? ncr.severity}, open ${differenceInCalendarDays(today, ncr.raisedOn)} days.`,
  }));
}

/** Runs a standard check. */
export async function runSopCheck(checkType: string, params: SopRuleParams): Promise<SopViolation[]> {
  const jobIds = params.jobIds?.length ? params.jobIds : null;
  switch (checkType) {
    case SopCheckType.MISSING_COMPETENCES:
      return competenceViolations(jobIds, true);
    case SopCheckType.EXPIRED_COMPETENCES:
      return competenceViolations(jobIds, false);
    case SopCheckType.UNACKNOWLEDGED_DOCUMENT: {
      const rows = await findUnacknowledgedDocuments(jobIds ? await getScopePersonIds(jobIds) : null);
      const row = rows.find(item => item.documentId === params.documentId);
      return personViolations(row?.personIds ?? [], () =>
        row ? `Has not acknowledged ${row.documentNo}.` : null
      );
    }
    case SopCheckType.OVERDUE_INDUCTIONS:
      return personViolations(
        await findOverdueInductions(jobIds ? await getScopePersonIds(jobIds) : null),
        () => 'Induction still open after 30 days.'
      );
    case SopCheckType.PROBATION_WITHOUT_APPRAISAL:
      return personViolations(
        await findProbationWithoutAppraisal(
          params.withinDays as number,
          jobIds ? await getScopePersonIds(jobIds) : null
        ),
        () =>
          params.withinDays
            ? `Probation ends within ${params.withinDays} days with no probation appraisal.`
            : 'Probation has ended with no probation appraisal.'
      );
    case SopCheckType.TRAINING_REFRESHER:
      return trainingRefresherViolations(params);
    case SopCheckType.NCR_CLOSURE_TIME:
      return ncrClosureViolations(params);
    default:
      throw aiError(`Unknown check: ${checkType}`, 'BAD_USER_INPUT');
  }
}

/** The catalogue, described for the AI that proposes rules. */
export function describeSopChecks() {
  const details: Record<SopCheckTypeValue, string> = {
    'missing-competences':
      'current employees missing a mandatory competence their job requires, or holding it below the required level. Params: jobIds (optional; all jobs if empty).',
    'expired-competences':
      'current employees holding an expired competence their job requires. Params: jobIds (optional).',
    'unacknowledged-document':
      "people a controlled document applies to who haven't acknowledged its current revision. Params: documentId (optional; this SOP if empty), jobIds (optional).",
    'overdue-inductions':
      'employees whose induction is still open more than 30 days after it started. Params: jobIds (optional).',
    'probation-without-appraisal':
      'employees on probation ending within withinDays days (0 = already ended) with no probation appraisal. Params: withinDays (required, 0-365), jobIds (optional).',
    'training-refresher':
      'current employees who have not attended a completed session of a training course in the last N months. Params: courseId (required), months (required, 1-120), jobIds (optional).',
    'ncr-closure-time':
      'NCRs still open more than N days after they were raised. Params: days (required, 1-3650), severity (optional: minor | major | critical).',
  };
  return (Object.keys(details) as SopCheckTypeValue[])
    .map(type => `- ${type} (${SopCheckTypeNames[type]}): ${details[type]}`)
    .join('\n');
}
