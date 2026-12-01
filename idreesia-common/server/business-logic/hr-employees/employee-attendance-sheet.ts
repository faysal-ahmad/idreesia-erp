import {
  People,
  type PersonDocument,
} from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import { getPersonImageUrls } from '../common/person-images';
import { hrError } from '../hr-common/errors';
import {
  approvedLeaves,
  ensureEmployeeRosterIndexes,
  leaveOn,
  lockJobDays,
  type RosterEntry,
} from './employee-roster';

/*
 * Employee attendance sheet: monthly totals per employee and job, from the
 * locked roster days. A day on full leave doesn't count towards attendance;
 * a half day leave still does.
 */

export interface EmployeeAttendanceSheetRow {
  _id: string;
  month: string;
  employeeId: string;
  name: string;
  cnicNumber: string | null;
  contactNumber: string | null;
  imageUrl: string | null;
  imageThumbnailUrl: string | null;
  jobId: string;
  jobName: string;
  daysOnRoster: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  unmarkedCount: number;
  leaveDays: number;
  percentage: number;
}

interface DayRecord {
  jobId: string;
  date: string;
  employees: RosterEntry[];
}

const MONTH_PATTERN = /^(0[1-9]|1[0-2])-\d{4}$/;

/** 'MM-yyyy' → the first and last calendar dates of the month. */
function monthRange(month: string) {
  if (!MONTH_PATTERN.test(month)) {
    throw hrError('BAD_USER_INPUT', 'Please select a valid month.');
  }
  const [mm, yyyy] = month.split('-');
  const lastDay = new Date(Date.UTC(Number(yyyy), Number(mm), 0)).getUTCDate();
  return {
    startDate: `${yyyy}-${mm}-01`,
    endDate: `${yyyy}-${mm}-${String(lastDay).padStart(2, '0')}`,
  };
}

/**
 * The month's attendance of one job's employees, or of every job's,
 * optionally only of some employees.
 */
export async function getEmployeeAttendanceSheet(args: {
  month: string;
  jobId?: string | null;
  employeeIds?: string[] | null;
}): Promise<EmployeeAttendanceSheetRow[]> {
  await ensureEmployeeRosterIndexes();
  const { startDate, endDate } = monthRange(args.month);

  const jobs = (await Jobs.find(args.jobId ? { _id: args.jobId } : {}).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  if (args.jobId && jobs.length === 0) {
    throw hrError('BAD_USER_INPUT', 'Please select a valid job.');
  }
  const jobName = new Map(jobs.map(job => [job._id, job.name]));

  // Make sure every past day of the month has its locked roster.
  for (const job of jobs) {
    await lockJobDays(job._id, startDate, endDate);
  }

  const records = (await EmployeeDayAttendances.find({
    jobId: { $in: jobs.map(job => job._id) },
    date: { $gte: startDate, $lte: endDate },
    ...(args.employeeIds ? { 'employees.employeeId': { $in: args.employeeIds } } : {}),
  }).fetchAsync()) as unknown as DayRecord[];
  records.sort((left, right) => left.date.localeCompare(right.date));
  if (args.employeeIds) {
    const wanted = new Set(args.employeeIds);
    for (const record of records) {
      record.employees = record.employees.filter(entry => wanted.has(entry.employeeId));
    }
  }

  const employeeIds = [
    ...new Set(records.flatMap(record => record.employees.map(entry => entry.employeeId))),
  ];
  const people = new Map(
    ((await People.find({ _id: { $in: employeeIds } }).fetchAsync()) as PersonDocument[]).map(
      person => [person._id, person]
    )
  );
  const leaves = await approvedLeaves(employeeIds, startDate, endDate);

  const rows = new Map<string, EmployeeAttendanceSheetRow>();
  for (const record of records) {
    for (const entry of record.employees) {
      const key = `${args.month}|${entry.employeeId}|${record.jobId}`;
      let row = rows.get(key);
      if (!row) {
        const shared = people.get(entry.employeeId)?.sharedData;
        row = {
          _id: key,
          month: args.month,
          employeeId: entry.employeeId,
          name: shared?.name || entry.name,
          cnicNumber: shared?.cnicNumber ?? null,
          contactNumber: shared?.contactNumber1 ?? null,
          ...getPersonImageUrls(shared),
          jobId: record.jobId,
          jobName: jobName.get(record.jobId) ?? '',
          daysOnRoster: 0,
          presentCount: 0,
          lateCount: 0,
          absentCount: 0,
          unmarkedCount: 0,
          leaveDays: 0,
          percentage: 0,
        };
        rows.set(key, row);
      }
      row.daysOnRoster += 1;
      const leave = leaveOn(leaves, entry.employeeId, record.date);
      if (leave === 'full') {
        row.leaveDays += 1;
        continue;
      }
      if (leave === 'half') row.leaveDays += 0.5;
      if (entry.attendance === 'present') row.presentCount += 1;
      else if (entry.attendance === 'late') row.lateCount += 1;
      else if (entry.attendance === 'absent') row.absentCount += 1;
      else row.unmarkedCount += 1;
    }
  }

  return [...rows.values()]
    .map(row => {
      // Days attendance applies to: every rostered day not on full leave.
      const workingDays =
        row.presentCount + row.lateCount + row.absentCount + row.unmarkedCount;
      return {
        ...row,
        percentage: workingDays
          ? Math.round(((row.presentCount + row.lateCount) / workingDays) * 100)
          : 0,
      };
    })
    .sort(
      (left, right) =>
        left.name.localeCompare(right.name) || left.jobName.localeCompare(right.jobName)
    );
}

/**
 * Each employee's attendance % for a month across all their jobs, by the
 * sheet's rule (full leave days don't count). Employees with no roster days
 * that month are left out.
 */
export async function getEmployeesMonthlyAttendance(args: {
  month: string;
  employeeIds: string[];
}): Promise<Map<string, number>> {
  const percentages = new Map<string, number>();
  if (args.employeeIds.length === 0) return percentages;

  const rows = await getEmployeeAttendanceSheet({
    month: args.month,
    employeeIds: args.employeeIds,
  });
  const totals = new Map<string, { days: number; attended: number }>();
  for (const row of rows) {
    const total = totals.get(row.employeeId) ?? { days: 0, attended: 0 };
    total.days += row.presentCount + row.lateCount + row.absentCount + row.unmarkedCount;
    total.attended += row.presentCount + row.lateCount;
    totals.set(row.employeeId, total);
  }
  for (const [employeeId, total] of totals) {
    percentages.set(
      employeeId,
      total.days ? Math.round((total.attended / total.days) * 100) : 0
    );
  }
  return percentages;
}
