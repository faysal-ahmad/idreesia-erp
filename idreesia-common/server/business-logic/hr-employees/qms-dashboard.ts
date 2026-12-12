import { endOfDay, startOfDay, startOfYear, subMonths } from 'date-fns';

import { EmploymentEventType } from 'meteor/idreesia-common/constants/hr/employment';
import {
  AppraisalStatus,
  CompetenceStatus,
  HrDocumentStatus,
  NcrStatus,
  OPEN_NCR_STATUSES,
  TrainingAttendance,
  TrainingResult,
  TrainingSessionStatus,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  Appraisals,
  EmploymentEvents,
  HrDocuments,
  Ncrs,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { getHrDocumentAcknowledgementSummary } from './documents';
import { getSkillsMatrix } from './employee-competences';
import { countOverdueActions } from './ncrs';
import { findOverdueInductions, findProbationWithoutAppraisal, getScopePersonIds } from './quality-checks';
import { countOpenSopFindings } from '../hr-employees-ai/sop-rules';
import { searchTrainingSessions } from './training';

/*
 * The quality dashboard (Quality → Dashboard): key figures across the QMS
 * records, a per-job competence table, and the alerts that need attention.
 */

const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 1000) / 10 : null;

export interface QmsAlert {
  key: string;
  count: number;
  message: string;
}

/** What needs attention now. Only alerts with something to report are returned. */
export async function getQmsAlerts(): Promise<QmsAlert[]> {
  const today = startOfDay(new Date());
  const [matrix, reviewDue, ncrs, effectiveness, inductions, probation, sopFindings] = await Promise.all([
    getSkillsMatrix(),
    HrDocuments.find({
      status: HrDocumentStatus.ACTIVE,
      reviewDueDate: { $lte: endOfDay(today) },
    }).countAsync(),
    Ncrs.find({ status: { $in: OPEN_NCR_STATUSES } }, { fields: { status: 1, actions: 1 } }).fetchAsync(),
    searchTrainingSessions({ effectivenessDue: true, pageSize: 1 }),
    findOverdueInductions(),
    findProbationWithoutAppraisal(30),
    countOpenSopFindings(),
  ]);
  const peopleWith = (status: string) =>
    matrix.rows.filter(row => row.cells.some(cell => cell.isRequired && cell.status === status)).length;
  const expired = peopleWith(CompetenceStatus.EXPIRED);
  const expiring = peopleWith(CompetenceStatus.EXPIRING);
  const overdueActions = ncrs.reduce((total, ncr) => total + countOverdueActions(ncr), 0);
  const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

  const alerts: QmsAlert[] = [
    {
      key: 'competences-expired',
      count: expired,
      message: `${expired} ${plural(expired, 'employee holds', 'employees hold')} an expired competence their job requires.`,
    },
    {
      key: 'competences-expiring',
      count: expiring,
      message: `${expiring} ${plural(expiring, 'employee has', 'employees have')} a required competence expiring soon.`,
    },
    {
      key: 'documents-review-due',
      count: reviewDue,
      message: `${reviewDue} controlled ${plural(reviewDue, 'document is', 'documents are')} due for review.`,
    },
    {
      key: 'ncr-actions-overdue',
      count: overdueActions,
      message: `${overdueActions} corrective ${plural(overdueActions, 'action is', 'actions are')} past the due date.`,
    },
    {
      key: 'training-effectiveness-due',
      count: effectiveness.totalResults,
      message: `${effectiveness.totalResults} training ${plural(effectiveness.totalResults, 'session is', 'sessions are')} due an effectiveness check.`,
    },
    {
      key: 'inductions-overdue',
      count: inductions.length,
      message: `${inductions.length} ${plural(inductions.length, 'induction is', 'inductions are')} still open after 30 days.`,
    },
    {
      key: 'probation-without-appraisal',
      count: probation.length,
      message: `${probation.length} ${plural(probation.length, 'employee', 'employees')} on probation ending within 30 days ${plural(probation.length, 'has', 'have')} no probation appraisal.`,
    },
    {
      key: 'sop-findings',
      count: sopFindings,
      message: `${sopFindings} open SOP compliance ${plural(sopFindings, 'finding', 'findings')}.`,
    },
  ];
  return alerts.filter(alert => alert.count > 0);
}

/**
 * Of the people whose probation ended in the period, how many were
 * confirmed and how many left while still on probation.
 */
async function getProbationOutcomes(since: Date) {
  const events = await EmploymentEvents.find(
    {
      eventType: { $in: [EmploymentEventType.CONFIRMED, EmploymentEventType.EXITED] },
      effectiveDate: { $gte: since },
    },
    { fields: { personId: 1, eventType: 1, effectiveDate: 1 } }
  ).fetchAsync();
  const confirmed = events.filter(event => event.eventType === EmploymentEventType.CONFIRMED).length;
  const exits = events.filter(event => event.eventType === EmploymentEventType.EXITED);
  if (!exits.length) return { confirmed, exitedOnProbation: 0, exits: 0 };

  // An exit was on probation when nothing confirmed them since they last joined.
  const history = await EmploymentEvents.find(
    {
      personId: { $in: [...new Set(exits.map(event => event.personId))] },
      eventType: {
        $in: [EmploymentEventType.JOINED, EmploymentEventType.REJOINED, EmploymentEventType.CONFIRMED],
      },
    },
    { fields: { personId: 1, eventType: 1, effectiveDate: 1 }, sort: { effectiveDate: 1 } }
  ).fetchAsync();
  const exitedOnProbation = exits.filter(exit => {
    const before = history.filter(
      event =>
        event.personId === exit.personId &&
        (event.effectiveDate as Date) <= (exit.effectiveDate as Date)
    );
    const last = before[before.length - 1];
    return !!last && last.eventType !== EmploymentEventType.CONFIRMED;
  }).length;
  return { confirmed, exitedOnProbation, exits: exits.length };
}

export async function getQmsDashboard({ jobId }: { jobId?: string | null } = {}) {
  const today = startOfDay(new Date());
  const yearStart = startOfYear(today);
  const yearAgo = subMonths(today, 12);
  const jobIds = jobId ? [jobId] : null;
  const scope = await getScopePersonIds(jobIds);

  const [matrix, sessions, effectiveness, appraisals, documents, ncrs, probation, outcomes, alerts] =
    await Promise.all([
      getSkillsMatrix({ jobIds }),
      TrainingSessions.find(
        { status: TrainingSessionStatus.COMPLETED, completedAt: { $gte: yearStart } },
        { fields: { attendees: 1 } }
      ).fetchAsync(),
      searchTrainingSessions({ effectivenessDue: true, pageSize: 1 }),
      Appraisals.find(
        {
          personId: { $in: scope },
          status: {
            $in: [AppraisalStatus.REVIEWED, AppraisalStatus.ACKNOWLEDGED, AppraisalStatus.CLOSED],
          },
          periodTo: { $gte: yearAgo },
        },
        { fields: { personId: 1 } }
      ).fetchAsync(),
      HrDocuments.find({ status: HrDocumentStatus.ACTIVE }).fetchAsync(),
      Ncrs.find(
        { status: { $in: OPEN_NCR_STATUSES } },
        { fields: { status: 1, actions: 1 } }
      ).fetchAsync(),
      findProbationWithoutAppraisal(30, scope),
      getProbationOutcomes(yearAgo),
      getQmsAlerts(),
    ]);

  // Competence: every required cell of the people in scope.
  const required = matrix.rows.flatMap(row => row.cells.filter(cell => cell.isRequired));
  const countCells = (cells: typeof required, status: string) =>
    cells.filter(cell => cell.status === status).length;
  const metStatuses: string[] = [CompetenceStatus.MET, CompetenceStatus.EXPIRING];
  const perJob = new Map<string, { employees: number; required: number; met: number; expired: number; missing: number }>();
  matrix.rows.forEach(row => {
    const entry = perJob.get(row.jobId) ?? { employees: 0, required: 0, met: 0, expired: 0, missing: 0 };
    const cells = row.cells.filter(cell => cell.isRequired);
    entry.employees += 1;
    entry.required += cells.length;
    entry.met += cells.filter(cell => metStatuses.includes(cell.status)).length;
    entry.expired += countCells(cells, CompetenceStatus.EXPIRED);
    entry.missing += countCells(cells, CompetenceStatus.MISSING) + countCells(cells, CompetenceStatus.BELOW_LEVEL);
    perJob.set(row.jobId, entry);
  });
  const met = required.filter(cell => metStatuses.includes(cell.status)).length;

  // Training this year.
  const trained = new Set<string>();
  sessions.forEach(session =>
    session.attendees.forEach(attendee => {
      if (attendee.attendance === TrainingAttendance.PRESENT && attendee.result === TrainingResult.PASS) {
        trained.add(attendee.personId);
      }
    })
  );

  // Documents with an approved revision.
  const current = documents.filter(document => document.currentRevisionId);
  const summaries = await Promise.all(current.map(document => getHrDocumentAcknowledgementSummary(document)));
  const audience = summaries.reduce((total, item) => total + item.audienceCount, 0);
  const acknowledged = summaries.reduce((total, item) => total + item.acknowledgedCount, 0);
  const reviewDue = documents.filter(
    document => document.reviewDueDate && document.reviewDueDate <= endOfDay(today)
  ).length;

  const appraised = new Set(appraisals.map(appraisal => appraisal.personId)).size;
  const headcount = scope.length;
  const exits = jobId
    ? await EmploymentEvents.find({
        eventType: EmploymentEventType.EXITED,
        effectiveDate: { $gte: yearAgo },
        'details.jobId': jobId,
      }).countAsync()
    : outcomes.exits;
  const probationEnded = outcomes.confirmed + outcomes.exitedOnProbation;

  return {
    asOf: today,
    headcount,
    competence: {
      required: required.length,
      met,
      coveragePercent: percent(met, required.length),
      expiring: countCells(required, CompetenceStatus.EXPIRING),
      expired: countCells(required, CompetenceStatus.EXPIRED),
      missing: countCells(required, CompetenceStatus.MISSING) + countCells(required, CompetenceStatus.BELOW_LEVEL),
    },
    perJob: [...perJob.entries()].map(([id, entry]) => ({
      jobId: id,
      ...entry,
      coveragePercent: percent(entry.met, entry.required),
    })),
    training: {
      sessionsCompleted: sessions.length,
      peopleTrained: trained.size,
      effectivenessDue: effectiveness.totalResults,
    },
    appraisals: {
      appraised,
      coveragePercent: percent(appraised, headcount),
      probationWithoutAppraisal: probation.length,
    },
    documents: {
      active: documents.length,
      audience,
      acknowledged,
      acknowledgementPercent: percent(acknowledged, audience),
      reviewDue,
    },
    capa: {
      openNcrs: ncrs.filter(ncr => ncr.status !== NcrStatus.VERIFIED).length,
      awaitingClosure: ncrs.filter(ncr => ncr.status === NcrStatus.VERIFIED).length,
      overdueActions: ncrs.reduce((total, ncr) => total + countOverdueActions(ncr), 0),
    },
    people: {
      exits,
      turnoverPercent: percent(exits, headcount),
      probationConfirmed: outcomes.confirmed,
      probationExited: outcomes.exitedOnProbation,
      probationPassPercent: percent(outcomes.confirmed, probationEnded),
    },
    alerts,
  };
}
