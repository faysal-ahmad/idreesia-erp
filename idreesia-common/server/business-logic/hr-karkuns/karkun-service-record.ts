import { startOfDay, subMonths } from 'date-fns';

import {
  KarkunInductionStatus,
  KarkunTrainingAttendance,
  KarkunTrainingResult,
  KarkunTrainingSessionStatus,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  DutyDayAttendances,
  DutyTeamAssignments,
  KarkunCompetences,
  KarkunInductions,
  KarkunTrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { hrError } from '../hr-common/errors';
import { formatKarachiDate, todayInKarachi } from '../hr-common/duty-planning-dates';
import { CURRENT_KARKUN_SELECTOR } from './karkun-competences';
import { getPersonKarkunDocuments } from './karkun-documents';

/*
 * A karkun's service record: their teams, their attendance on duty, the
 * training they attended, and their competences, inductions and document
 * acknowledgements. Worked out when asked for; nothing is stored.
 */

interface AttendanceRow {
  date: string;
  karkuns?: Array<{ karkunId: string; attendance?: string | null }>;
}

export interface KarkunServiceAttendance {
  /** Distinct dates the karkun was on a day's duty. */
  daysOnDuty: number;
  /** Shifts on duty (a day can have more than one). */
  shifts: number;
  present: number;
  late: number;
  absent: number;
  unmarked: number;
  /** Present or late, out of the shifts with attendance marked. */
  reliabilityPercent: number | null;
}

const percent = (part: number, whole: number) =>
  whole ? Math.round((part / whole) * 1000) / 10 : null;

function summarize(rows: AttendanceRow[], personId: string): KarkunServiceAttendance {
  const dates = new Set<string>();
  const counts = { present: 0, late: 0, absent: 0, unmarked: 0 };
  let shifts = 0;
  rows.forEach(row =>
    (row.karkuns ?? []).forEach(karkun => {
      if (karkun.karkunId !== personId) return;
      shifts += 1;
      dates.add(row.date);
      if (karkun.attendance === 'present') counts.present += 1;
      else if (karkun.attendance === 'late') counts.late += 1;
      else if (karkun.attendance === 'absent') counts.absent += 1;
      else counts.unmarked += 1;
    })
  );
  const marked = counts.present + counts.late + counts.absent;
  return {
    daysOnDuty: dates.size,
    shifts,
    ...counts,
    reliabilityPercent: percent(counts.present + counts.late, marked),
  };
}

export async function getKarkunServiceRecord(personId: string) {
  const person = await People.findOneAsync(
    { _id: { $eq: personId }, ...CURRENT_KARKUN_SELECTOR },
    { fields: { _id: 1 } }
  );
  if (!person) throw hrError('NOT_FOUND', 'That karkun was not found.');

  const today = todayInKarachi();
  const yearAgo = formatKarachiDate(subMonths(new Date(), 12));
  const [teams, rows, sessions, competences, inductionsCompleted, documents] = await Promise.all([
    Teams.find(
      { 'members.karkunId': personId },
      { fields: { name: 1, dutyId: 1, members: 1 }, sort: { name: 1 } }
    ).fetchAsync() as unknown as Promise<
      Array<{
        _id: string;
        name: string;
        dutyId: string;
        members?: Array<{ karkunId: string; isCoordinator?: boolean | null }>;
      }>
    >,
    DutyDayAttendances.find(
      { 'karkuns.karkunId': personId, date: { $lte: today } },
      { fields: { date: 1, karkuns: 1 }, sort: { date: 1 } }
    ).fetchAsync() as unknown as Promise<AttendanceRow[]>,
    KarkunTrainingSessions.find(
      { 'attendees.personId': personId, status: KarkunTrainingSessionStatus.COMPLETED },
      { sort: { scheduledOn: -1 } }
    ).fetchAsync(),
    KarkunCompetences.find(
      { personId, isCurrent: true },
      { fields: { expiresOn: 1 } }
    ).fetchAsync(),
    KarkunInductions.find({ personId, status: KarkunInductionStatus.COMPLETED }).countAsync(),
    getPersonKarkunDocuments(personId),
  ]);

  const assignments = (await DutyTeamAssignments.find(
    { teamId: { $in: teams.map(team => team._id) } },
    { fields: { teamId: 1, locationId: 1, shiftId: 1 } }
  ).fetchAsync()) as Array<{ teamId: string; locationId: string; shiftId: string }>;
  const assignmentOf = new Map(assignments.map(item => [item.teamId, item]));

  const training = sessions.map(session => {
    const attendee = session.attendees.find(item => item.personId === personId);
    return {
      sessionId: session._id,
      courseId: session.courseId,
      title: session.title,
      scheduledOn: session.scheduledOn,
      attendance: attendee?.attendance ?? null,
      result: attendee?.result ?? null,
    };
  });
  const dayStart = startOfDay(new Date());

  return {
    personId,
    teams: teams.map(team => ({
      teamId: team._id,
      teamName: team.name,
      dutyId: team.dutyId,
      locationId: assignmentOf.get(team._id)?.locationId ?? null,
      shiftId: assignmentOf.get(team._id)?.shiftId ?? null,
      isCoordinator: !!(team.members ?? []).find(member => member.karkunId === personId)
        ?.isCoordinator,
    })),
    attendance: {
      firstDutyDate: rows.length ? rows[0].date : null,
      lastDutyDate: rows.length ? rows[rows.length - 1].date : null,
      allTime: summarize(rows, personId),
      lastTwelveMonths: summarize(
        rows.filter(row => row.date >= yearAgo),
        personId
      ),
    },
    training: {
      sessionsAttended: training.filter(
        item => item.attendance === KarkunTrainingAttendance.PRESENT
      ).length,
      sessionsPassed: training.filter(item => item.result === KarkunTrainingResult.PASS).length,
      sessions: training,
    },
    // Current records that haven't expired.
    currentCompetences: competences.filter(
      record => !record.expiresOn || record.expiresOn >= dayStart
    ).length,
    inductionsCompleted,
    documents: {
      applicable: documents.length,
      // Of the current revisions.
      acknowledged: documents.filter(item => !!item.acknowledgement).length,
    },
  };
}
