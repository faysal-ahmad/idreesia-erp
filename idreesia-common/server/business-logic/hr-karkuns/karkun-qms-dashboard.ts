import { endOfDay, startOfDay, startOfYear } from 'date-fns';

import {
  KARKUN_ATTENDANCE_WINDOW_DAYS,
  KarkunCompetenceStatus,
  KarkunDocumentStatus,
  KarkunInductionStatus,
  KarkunNcrStatus,
  KarkunTrainingAttendance,
  KarkunTrainingResult,
  KarkunTrainingSessionStatus,
  OPEN_KARKUN_NCR_STATUSES,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  DutyDayAttendances,
  KarkunDocumentAcknowledgements,
  KarkunDocuments,
  KarkunInductions,
  KarkunNcrs,
  KarkunTrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { addCalendarDays, todayInKarachi } from '../hr-common/duty-planning-dates';
import { countOpenSopFindings } from '../hr-karkuns-ai/sop-rules';
import { getKarkunSkillsMatrix } from './karkun-competences';
import { findKarkunDocumentIdsForDuties, getKarkunDocumentAudience } from './karkun-documents';
import {
  countKarkunOverdueActions,
  visibleKarkunNcrSelector,
  type KarkunNcrAccess,
} from './karkun-ncrs';
import {
  findKarkunShiftsNotCovered,
  findKarkunShiftsWithoutCoordinator,
  findKarkunsWithOverdueInductions,
  getKarkunScopePersonIds,
  getKarkunsByDuty,
} from './karkun-quality-checks';

/*
 * The karkun quality dashboard (Quality → Dashboard): key figures across the
 * karkun QMS and duty records, per-duty competence and attendance tables,
 * and the alerts that need attention. Read-only, worked out when asked for.
 * Restricted NCRs only count for users who can see them.
 */

const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 1000) / 10 : null;

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const NO_RESTRICTED: KarkunNcrAccess = { canSeeRestricted: false };

export interface KarkunQmsAlert {
  key: string;
  count: number;
  message: string;
}

/**
 * The documents a duty's figures cover: those assigned to the duty, its
 * teams or the karkuns on them; every document when not narrowed.
 */
async function documentSelectorFor(dutyId: string | null, scope: string[]) {
  if (!dutyId) return {};
  return { _id: { $in: await findKarkunDocumentIdsForDuties([dutyId], scope) } };
}

/**
 * What needs attention now, across every duty or for one duty (its
 * karkuns, shifts, NCRs and the documents that concern it). Only alerts
 * with something to report are returned.
 */
export async function getKarkunQmsAlerts(
  access: KarkunNcrAccess = NO_RESTRICTED,
  dutyId: string | null = null
): Promise<KarkunQmsAlert[]> {
  const today = startOfDay(new Date());
  const dutyIds = dutyId ? [dutyId] : null;
  const scope = dutyIds ? await getKarkunScopePersonIds(dutyIds) : null;
  const documentSelector = await documentSelectorFor(dutyId, scope ?? []);
  const [matrix, reviewDue, ncrs, inductions, withoutCoordinator, notCovered, sopFindings] = await Promise.all([
    getKarkunSkillsMatrix({ dutyIds }),
    KarkunDocuments.find({
      ...documentSelector,
      status: KarkunDocumentStatus.ACTIVE,
      reviewDueDate: { $lte: endOfDay(today) },
    }).countAsync(),
    KarkunNcrs.find(
      {
        status: { $in: OPEN_KARKUN_NCR_STATUSES },
        ...(dutyId ? { dutyId } : {}),
        ...visibleKarkunNcrSelector(access),
      },
      { fields: { status: 1, actions: 1 } }
    ).fetchAsync(),
    findKarkunsWithOverdueInductions(scope),
    findKarkunShiftsWithoutCoordinator(dutyIds),
    findKarkunShiftsNotCovered(dutyIds),
    // SOP findings are not kept per duty: counted across every duty only.
    dutyId ? 0 : countOpenSopFindings(),
  ]);
  const karkunsWith = (status: string) =>
    matrix.rows.filter(row => row.cells.some(cell => cell.isRequired && cell.status === status))
      .length;
  const expired = karkunsWith(KarkunCompetenceStatus.EXPIRED);
  const expiring = karkunsWith(KarkunCompetenceStatus.EXPIRING);
  const overdueActions = ncrs.reduce((total, ncr) => total + countKarkunOverdueActions(ncr), 0);

  const alerts: KarkunQmsAlert[] = [
    {
      key: 'competences-expired',
      count: expired,
      message: `${expired} ${plural(expired, 'karkun holds', 'karkuns hold')} an expired competence their duty requires.`,
    },
    {
      key: 'competences-expiring',
      count: expiring,
      message: `${expiring} ${plural(expiring, 'karkun has', 'karkuns have')} a required competence expiring soon.`,
    },
    {
      key: 'documents-review-due',
      count: reviewDue,
      message: `${reviewDue} karkun ${plural(reviewDue, 'document is', 'documents are')} due for review.`,
    },
    {
      key: 'ncr-actions-overdue',
      count: overdueActions,
      message: `${overdueActions} corrective ${plural(overdueActions, 'action is', 'actions are')} past the due date.`,
    },
    {
      key: 'inductions-overdue',
      count: inductions.length,
      message: `${inductions.length} karkun ${plural(inductions.length, 'induction is', 'inductions are')} still open after 30 days.`,
    },
    {
      key: 'shifts-without-coordinator',
      count: withoutCoordinator.length,
      message: `${withoutCoordinator.length} ${plural(withoutCoordinator.length, 'shift is', 'shifts are')} covered by a team with no coordinator.`,
    },
    {
      key: 'shifts-not-covered',
      count: notCovered.length,
      message: `${notCovered.length} ${plural(notCovered.length, 'shift has', 'shifts have')} no team.`,
    },
    {
      key: 'sop-findings',
      count: sopFindings,
      message: `${sopFindings} open SOP compliance ${plural(sopFindings, 'finding', 'findings')}.`,
    },
  ];
  return alerts.filter(alert => alert.count > 0);
}

interface AttendanceCounts {
  present: number;
  late: number;
  absent: number;
}

const attendanceFigures = (counts: AttendanceCounts) => {
  const marked = counts.present + counts.late + counts.absent;
  return {
    marked,
    ...counts,
    presentPercent: percent(counts.present, marked),
    latePercent: percent(counts.late, marked),
    absentPercent: percent(counts.absent, marked),
  };
};

/**
 * Attendance over the last KARKUN_ATTENDANCE_WINDOW_DAYS days (today
 * included, Karachi dates), overall and per duty: only marked attendance
 * counts. Also who came (present or late) on any day's duty.
 */
async function getAttendanceWindow(dutyIds: string[] | null) {
  const today = todayInKarachi();
  const from = addCalendarDays(today, -(KARKUN_ATTENDANCE_WINDOW_DAYS - 1));
  const rows = (await DutyDayAttendances.find(
    {
      date: { $gte: from, $lte: today },
      ...(dutyIds ? { dutyId: { $in: dutyIds } } : {}),
    },
    { fields: { dutyId: 1, karkuns: 1 } }
  ).fetchAsync()) as Array<{
    dutyId: string;
    karkuns?: Array<{ karkunId: string; attendance?: string | null }>;
  }>;
  const overall: AttendanceCounts = { present: 0, late: 0, absent: 0 };
  const perDuty = new Map<string, AttendanceCounts>();
  const seen = new Set<string>();
  rows.forEach(row => {
    const duty = perDuty.get(row.dutyId) ?? { present: 0, late: 0, absent: 0 };
    (row.karkuns ?? []).forEach(karkun => {
      const status = karkun.attendance as keyof AttendanceCounts | null | undefined;
      // On duty means they came: present or late. Absent or unmarked doesn't count.
      if (status === 'present' || status === 'late') seen.add(karkun.karkunId);
      if (status === 'present' || status === 'late' || status === 'absent') {
        overall[status] += 1;
        duty[status] += 1;
      }
    });
    perDuty.set(row.dutyId, duty);
  });
  return { from, to: today, overall, perDuty, seen };
}

export interface KarkunDutyFigures {
  dutyId: string;
  karkuns: number;
  required: number;
  met: number;
  coveragePercent: number | null;
  missing: number;
  expiring: number;
  expired: number;
  attendance: ReturnType<typeof attendanceFigures>;
}

export async function getKarkunQmsDashboard(
  { dutyId }: { dutyId?: string | null } = {},
  access: KarkunNcrAccess = NO_RESTRICTED
) {
  const today = startOfDay(new Date());
  const yearStart = startOfYear(today);
  const dutyIds = dutyId ? [dutyId] : null;
  const karkunsByDuty = await getKarkunsByDuty(dutyIds);
  const scope = [...new Set([...karkunsByDuty.values()].flat())];
  const inScope = new Set(scope);
  const documentSelector = await documentSelectorFor(dutyId ?? null, scope);

  const [matrix, sessions, documents, openInductions, overdueInductions, ncrs, attendance, alerts] =
    await Promise.all([
      getKarkunSkillsMatrix({ dutyIds }),
      KarkunTrainingSessions.find(
        { status: KarkunTrainingSessionStatus.COMPLETED, completedAt: { $gte: yearStart } },
        { fields: { attendees: 1 } }
      ).fetchAsync(),
      KarkunDocuments.find({ ...documentSelector, status: KarkunDocumentStatus.ACTIVE }).fetchAsync(),
      KarkunInductions.find(
        { status: KarkunInductionStatus.OPEN, personId: { $in: scope } },
        { fields: { personId: 1 } }
      ).countAsync(),
      findKarkunsWithOverdueInductions(scope),
      KarkunNcrs.find(
        {
          status: { $in: OPEN_KARKUN_NCR_STATUSES },
          ...(dutyId ? { dutyId } : {}),
          ...visibleKarkunNcrSelector(access),
        },
        { fields: { status: 1, actions: 1 } }
      ).fetchAsync(),
      getAttendanceWindow(dutyIds),
      getKarkunQmsAlerts(access, dutyId ?? null),
    ]);

  // Competence: every required cell of the karkuns in scope, and per duty
  // the cells that duty requires of the karkuns on its teams.
  const metStatuses: string[] = [KarkunCompetenceStatus.MET, KarkunCompetenceStatus.EXPIRING];
  const required = matrix.rows.flatMap(row => row.cells.filter(cell => cell.isRequired));
  const countCells = (cells: typeof required, ...statuses: string[]) =>
    cells.filter(cell => statuses.includes(cell.status)).length;
  const perDuty = new Map<string, Omit<KarkunDutyFigures, 'coveragePercent' | 'attendance'>>();
  const entryOf = (id: string) => {
    const entry = perDuty.get(id) ?? {
      dutyId: id,
      karkuns: 0,
      required: 0,
      met: 0,
      missing: 0,
      expiring: 0,
      expired: 0,
    };
    perDuty.set(id, entry);
    return entry;
  };
  // A row per duty with karkuns on its teams, or attendance in the window.
  karkunsByDuty.forEach((members, id) => {
    if (members.length) entryOf(id).karkuns = members.length;
  });
  [...attendance.perDuty.keys()].forEach(id => entryOf(id));
  matrix.rows.forEach(row =>
    row.dutyIds.forEach(id => {
      const entry = entryOf(id);
      const cells = row.cells.filter(cell => cell.isRequired && cell.dutyIds.includes(id));
      entry.required += cells.length;
      entry.met += countCells(cells, ...metStatuses);
      entry.missing += countCells(
        cells,
        KarkunCompetenceStatus.MISSING,
        KarkunCompetenceStatus.BELOW_LEVEL
      );
      entry.expiring += countCells(cells, KarkunCompetenceStatus.EXPIRING);
      entry.expired += countCells(cells, KarkunCompetenceStatus.EXPIRED);
    })
  );
  const met = countCells(required, ...metStatuses);

  // Training this year: sessions with a karkun in scope, and who passed.
  const trained = new Set<string>();
  let sessionsCompleted = 0;
  sessions.forEach(session => {
    const attendees = session.attendees.filter(attendee => inScope.has(attendee.personId));
    if (dutyId && !attendees.length) return;
    sessionsCompleted += 1;
    attendees.forEach(attendee => {
      if (
        attendee.attendance === KarkunTrainingAttendance.PRESENT &&
        attendee.result === KarkunTrainingResult.PASS
      ) {
        trained.add(attendee.personId);
      }
    });
  });

  // Documents with an approved revision: acknowledgements among the scope.
  const current = documents.filter(document => document.currentRevisionId);
  const summaries = await Promise.all(
    current.map(async document => {
      const audience = (await getKarkunDocumentAudience(document._id)).filter(id =>
        inScope.has(id)
      );
      const acknowledged = audience.length
        ? await KarkunDocumentAcknowledgements.find({
            revisionId: document.currentRevisionId as string,
            personId: { $in: audience },
          }).countAsync()
        : 0;
      return { audience: audience.length, acknowledged };
    })
  );
  const audience = summaries.reduce((total, item) => total + item.audience, 0);
  const acknowledged = summaries.reduce((total, item) => total + item.acknowledged, 0);
  const reviewDue = documents.filter(
    document => document.reviewDueDate && document.reviewDueDate <= endOfDay(today)
  ).length;

  const idlePersonIds = scope.filter(id => !attendance.seen.has(id));

  return {
    asOf: today,
    activeKarkuns: scope.length,
    competence: {
      required: required.length,
      met,
      coveragePercent: percent(met, required.length),
      expiring: countCells(required, KarkunCompetenceStatus.EXPIRING),
      expired: countCells(required, KarkunCompetenceStatus.EXPIRED),
      missing: countCells(
        required,
        KarkunCompetenceStatus.MISSING,
        KarkunCompetenceStatus.BELOW_LEVEL
      ),
    },
    perDuty: [...perDuty.values()].map(entry => ({
      ...entry,
      coveragePercent: percent(entry.met, entry.required),
      attendance: attendanceFigures(
        attendance.perDuty.get(entry.dutyId) ?? { present: 0, late: 0, absent: 0 }
      ),
    })) as KarkunDutyFigures[],
    training: {
      sessionsCompleted,
      karkunsTrained: trained.size,
    },
    documents: {
      active: documents.length,
      audience,
      acknowledged,
      acknowledgementPercent: percent(acknowledged, audience),
      reviewDue,
    },
    inductions: {
      open: openInductions,
      overdue: overdueInductions.length,
    },
    capa: {
      // Every NCR not yet closed, as the Corrective Actions page's "Not
      // closed" filter shows; those awaiting closure are among them.
      openNcrs: ncrs.length,
      awaitingClosure: ncrs.filter(ncr => ncr.status === KarkunNcrStatus.VERIFIED).length,
      overdueActions: ncrs.reduce((total, ncr) => total + countKarkunOverdueActions(ncr), 0),
    },
    attendance: {
      fromDate: attendance.from,
      toDate: attendance.to,
      ...attendanceFigures(attendance.overall),
      // Karkuns on the teams with no day on duty (present or late) in the window.
      karkunsWithoutDuty: idlePersonIds.length,
      karkunsWithoutDutyIds: idlePersonIds,
    },
    alerts,
  };
}
