import {
  EmployeeDayAttendances,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import { attendanceFromCheckIn } from '../hr-karkuns/duty-check-in-attendance';
import {
  approvedLeaves,
  ensureEmployeeRosterIndexes,
  leaveOn,
  lockJobDays,
  type RosterEntry,
} from './employee-roster';
import {
  addCalendarDays,
  isCalendarDate,
  karachiDateTime,
  karachiMinutesOfDay,
  todayInKarachi,
} from '../hr-common/duty-planning-dates';

interface DayAttendanceDocument {
  _id: string;
  jobId: string;
  date: string;
  employees: RosterEntry[];
}

type LeaveDocument = Awaited<ReturnType<typeof approvedLeaves>>[number];

/** Each job's start time as minutes of the day (Karachi), null when it has none. */
async function jobStartMinutes(jobIds?: string[]) {
  const jobs = (await Jobs.find(
    jobIds ? { _id: { $in: jobIds } } : {},
    { fields: { _id: 1, startTime: 1 } }
  ).fetchAsync()) as Array<{ _id: string; startTime?: string | null }>;
  return new Map(jobs.map(job => [job._id, karachiMinutesOfDay(job.startTime)]));
}

/**
 * Marks the unmarked entries of one day record (only `employeeId`'s, when
 * given) from their check-in: present / late against the job's start time,
 * absent without one, except on full day leave. Returns the number marked.
 */
async function markRecordFromCheckIns(
  record: DayAttendanceDocument,
  start: number | null,
  leaves: LeaveDocument[],
  user: { _id: string },
  employeeId?: string
) {
  let marked = 0;
  for (const entry of record.employees) {
    if (entry.attendance) continue;
    if (employeeId && entry.employeeId !== employeeId) continue;
    let attendance: string;
    if (!entry.checkInAt) attendance = 'absent';
    else if (start === null) attendance = 'present';
    else attendance = attendanceFromCheckIn(entry.checkInAt, karachiDateTime(record.date, start));
    if (attendance === 'absent' && leaveOn(leaves, entry.employeeId, record.date) === 'full') {
      continue;
    }

    const now = new Date();
    marked += await EmployeeDayAttendances.updateAsync(
      {
        _id: record._id,
        employees: {
          $elemMatch: { employeeId: entry.employeeId, attendance: { $exists: false } },
        },
      },
      {
        $set: {
          'employees.$.attendance': attendance,
          'employees.$.attendanceUpdatedAt': now,
          'employees.$.attendanceUpdatedBy': user._id,
          updatedAt: now,
          updatedBy: user._id,
        },
      }
    );
  }
  return marked;
}

/**
 * Marks the attendance of every employee on a job's roster for `date` (the
 * previous day by default) that was not recorded yet, from their check-in at
 * the attendance kiosk and the job's start time, as for karkuns: present
 * within the grace period, late after it, absent without a check-in. A job
 * with no start time can't be judged late: a check-in is present. Marks that
 * were already set are left alone, and so are employees on full day leave
 * who didn't check in (a half day leave still expects them). Locks the day's
 * rosters first, in case the daily locking job didn't run. Returns the number of employees marked.
 */
export async function markEmployeeAbsences(
  user: { _id: string },
  date = addCalendarDays(todayInKarachi(), -1),
  reportProgress?: (fraction: number) => Promise<void>
) {
  await ensureEmployeeRosterIndexes();
  const startMinutes = await jobStartMinutes();
  for (const jobId of startMinutes.keys()) {
    await lockJobDays(jobId, date, date);
  }

  const records = (await EmployeeDayAttendances.find({
    date,
  }).fetchAsync()) as unknown as DayAttendanceDocument[];
  const leaves = await approvedLeaves(
    records.flatMap(record => record.employees.map(entry => entry.employeeId)),
    date,
    date
  );

  let marked = 0;
  for (let index = 0; index < records.length; index += 1) {
    const record = records[index];
    marked += await markRecordFromCheckIns(
      record,
      startMinutes.get(record.jobId) ?? null,
      leaves,
      user
    );
    if (reportProgress) await reportProgress((index + 1) / records.length);
  }

  if (reportProgress && records.length === 0) await reportProgress(1);
  return marked;
}

/**
 * Removes the absent marks an approved full day leave covers, for leave that
 * was approved after the days were marked. Present and late marks are left
 * alone (the employee did come), and so is a half day leave, which still
 * expects them. Returns the number of marks removed.
 */
export async function clearAbsencesForLeave(
  leave: { personId: string; fromDate: string; toDate: string; halfDay?: boolean | null },
  user: { _id: string }
) {
  if (leave.halfDay) return 0;
  if (!isCalendarDate(leave.fromDate) || !isCalendarDate(leave.toDate)) return 0;

  const records = (await EmployeeDayAttendances.find(
    {
      date: { $gte: leave.fromDate, $lte: leave.toDate },
      employees: { $elemMatch: { employeeId: leave.personId, attendance: 'absent' } },
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;

  let cleared = 0;
  for (const record of records) {
    const now = new Date();
    cleared += await EmployeeDayAttendances.updateAsync(
      {
        _id: record._id,
        employees: { $elemMatch: { employeeId: leave.personId, attendance: 'absent' } },
      },
      {
        $unset: {
          'employees.$.attendance': '',
          'employees.$.attendanceUpdatedAt': '',
          'employees.$.attendanceUpdatedBy': '',
        },
        $set: { updatedAt: now, updatedBy: user._id },
      }
    );
  }
  return cleared;
}

/**
 * Marks the days of a leave that was cancelled after it was approved: its
 * past days were left unmarked (a full day leave expects no attendance), and
 * the daily job only marks the day before. Each such day is marked from the
 * employee's check-in, as the daily job would have. Today and later are left
 * to the daily job. Returns the number of days marked.
 */
export async function markCancelledLeaveDays(
  leave: { personId: string; fromDate: string; toDate: string },
  user: { _id: string }
) {
  if (!isCalendarDate(leave.fromDate) || !isCalendarDate(leave.toDate)) return 0;
  const yesterday = addCalendarDays(todayInKarachi(), -1);
  const toDate = leave.toDate < yesterday ? leave.toDate : yesterday;
  if (leave.fromDate > toDate) return 0;

  const records = (await EmployeeDayAttendances.find({
    date: { $gte: leave.fromDate, $lte: toDate },
    'employees.employeeId': leave.personId,
  }).fetchAsync()) as unknown as DayAttendanceDocument[];
  if (records.length === 0) return 0;

  const startMinutes = await jobStartMinutes([...new Set(records.map(r => r.jobId))]);
  // Any other leave still approved on those days still counts.
  const leaves = await approvedLeaves([leave.personId], leave.fromDate, toDate);

  let marked = 0;
  for (const record of records) {
    marked += await markRecordFromCheckIns(
      record,
      startMinutes.get(record.jobId) ?? null,
      leaves,
      user,
      leave.personId
    );
  }
  return marked;
}
