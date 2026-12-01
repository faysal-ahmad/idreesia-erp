import {
  EmployeeDayAttendances,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  approvedLeaves,
  ensureEmployeeRosterIndexes,
  leaveOn,
  lockJobDays,
  type RosterEntry,
} from './employee-roster';
import { addCalendarDays, todayInKarachi } from '../hr-common/duty-planning-dates';

interface DayAttendanceDocument {
  _id: string;
  date: string;
  employees: RosterEntry[];
}

/**
 * Marks absent every employee on a job's roster for `date` (the previous day
 * by default) whose attendance was not recorded. Marks that were already set
 * are left alone, and so are employees on full day leave (a half day leave
 * still expects them). Locks the day's rosters first, in case the daily
 * locking job didn't run. Returns the number of employees marked.
 */
export async function markEmployeeAbsences(
  user: { _id: string },
  date = addCalendarDays(todayInKarachi(), -1),
  reportProgress?: (fraction: number) => Promise<void>
) {
  await ensureEmployeeRosterIndexes();
  const jobs = (await Jobs.find({}, { fields: { _id: 1 } }).fetchAsync()) as Array<{
    _id: string;
  }>;
  for (const job of jobs) {
    await lockJobDays(job._id, date, date);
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
    for (const entry of record.employees) {
      if (entry.attendance) continue;
      if (leaveOn(leaves, entry.employeeId, date) === 'full') continue;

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
            'employees.$.attendance': 'absent',
            'employees.$.attendanceUpdatedAt': now,
            'employees.$.attendanceUpdatedBy': user._id,
            updatedAt: now,
            updatedBy: user._id,
          },
        }
      );
    }
    if (reportProgress) await reportProgress((index + 1) / records.length);
  }

  if (reportProgress && records.length === 0) await reportProgress(1);
  return marked;
}
