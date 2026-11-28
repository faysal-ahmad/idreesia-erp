import { People } from 'meteor/idreesia-common/server/collections/common';
import { Salaries } from 'meteor/idreesia-common/server/collections/hr';

import { formatKarachiDate } from '../hr-common/duty-planning-dates';
import { payrollMonthDates, payrollMonthIndex } from './payroll-months';

/*
 * Who is on the payroll in a month: anyone whose employment overlaps it,
 * so someone who joins or leaves mid-month is included.
 */

type PersonDoc = NonNullable<Awaited<ReturnType<typeof People.findOneAsync>>>;

export function isEmployedInMonth(person: PersonDoc, month: string) {
  const { firstDate, lastDate } = payrollMonthDates(month);
  const start = person.employeeData?.employmentStartDate;
  const end = person.employeeData?.employmentEndDate;
  if (start && formatKarachiDate(new Date(start)) > lastDate) return false;
  if (end) return formatKarachiDate(new Date(end)) >= firstDate;
  return !!person.isEmployee;
}

/** People employed in a month; with requireJob, only those with a job. */
export async function findPeopleEmployedInMonth(
  month: string,
  { requireJob = false } = {}
) {
  const people = await People.find({
    deletedAt: { $exists: false },
    $or: [
      { isEmployee: true },
      { 'employeeData.employmentEndDate': { $exists: true, $ne: null } },
    ],
    ...(requireJob
      ? { 'employeeData.jobId': { $exists: true, $ne: null } }
      : {}),
  }).fetchAsync();
  return people.filter(person => isEmployedInMonth(person, month));
}

/**
 * A person's monthly salary for a month: from that month's salary row, else
 * their latest row before it, else 0.
 */
export async function getMonthlySalaryOf(personId: string, month: string) {
  const rows = await Salaries.find(
    { karkunId: personId },
    { fields: { month: 1, salary: 1, updatedAt: 1, createdAt: 1 } }
  ).fetchAsync();
  const index = payrollMonthIndex(month);
  const candidates = rows
    .filter(row => row.month && payrollMonthIndex(row.month) <= index)
    .sort(
      (a, b) =>
        payrollMonthIndex(b.month!) - payrollMonthIndex(a.month!) ||
        new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
          new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
    );
  return candidates[0]?.salary ?? 0;
}
