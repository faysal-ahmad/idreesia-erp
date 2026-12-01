import { People } from 'meteor/idreesia-common/server/collections/common';

import { formatKarachiDate } from '../hr-common/duty-planning-dates';
import { getPayForMonth } from './employee-pay';
import { payrollMonthDates } from './payroll-months';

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

/** A person's monthly salary for a month: their pay for it (employee-pay.ts). */
export async function getMonthlySalaryOf(personId: string, month: string) {
  return (await getPayForMonth(personId, month)).salary;
}
