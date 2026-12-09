import {
  EmploymentStatus,
  LeaveRequestStatus,
} from 'meteor/idreesia-common/constants/hr/employment';
import { isInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  People,
  type PersonDocument,
} from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  Jobs,
  LeaveRequests,
} from 'meteor/idreesia-common/server/collections/hr';

import { getPersonImageUrls } from '../common/person-images';
import {
  addCalendarDays,
  dayOfWeek,
  formatKarachiDate,
  isCalendarDate,
  todayInKarachi,
  type DayOfWeek,
} from '../hr-common/duty-planning-dates';
import { hrError } from '../hr-common/errors';

/*
 * Employee roster and attendance, per job. An employee is on their job's
 * roster on the days they work (employeeData.workingDays, none meaning every
 * day) while employed. At the start of each day the roster for that day is
 * written to EmployeeDayAttendances and locked. Attendance on a locked day is
 * recorded there by the attendance kiosk (not by HR). The roster can't be
 * changed by hand: approved leave (managed on the Leaves page, read live for
 * every day) is what takes an employee off it. On a full day leave they are
 * shown as off, with no attendance expected; a half day leave still expects
 * them.
 */

export type EmployeeAttendanceStatus = 'present' | 'late' | 'absent';

const ATTENDANCE_STATUSES: readonly EmployeeAttendanceStatus[] = [
  'present',
  'late',
  'absent',
];

export type LeaveKind = 'full' | 'half';

export interface LeaveDocument {
  personId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null;
}

export interface RosterEntry {
  employeeId: string;
  name: string;
  attendance?: EmployeeAttendanceStatus | null;
  attendanceUpdatedAt?: Date | null;
  attendanceUpdatedBy?: string | null;
  checkInAt?: Date | null;
  checkOutAt?: Date | null;
}

interface DayAttendanceDocument {
  _id: string;
  jobId: string;
  date: string;
  employees: RosterEntry[];
}

const uniqueIds = (ids: Array<string | null | undefined> | null | undefined) => [
  ...new Set((ids ?? []).filter((id): id is string => !!id)),
];

const byName = <T extends { name: string }>(left: T, right: T) =>
  left.name.localeCompare(right.name);

const MAX_DAY_COUNT = 14;

let indexesReady: Promise<void> | null = null;

/** Creates the roster indexes once. Call it outside any transaction. */
export function ensureEmployeeRosterIndexes() {
  if (!indexesReady) {
    indexesReady = createIndexes().catch(error => {
      indexesReady = null;
      throw error;
    });
  }
  return indexesReady;
}

async function createIndexes() {
  const attendances = EmployeeDayAttendances.rawCollection();
  await attendances.createIndex({ jobId: 1, date: 1 }, { unique: true });
  await attendances.createIndex({ 'employees.employeeId': 1, date: 1 });
}

function isDuplicateKey(error: unknown) {
  const code = (error as { code?: number }).code;
  return (
    code === 11000 ||
    (error instanceof Error && error.message.includes('E11000'))
  );
}

function assertDate(value: string, label: string) {
  if (!isCalendarDate(value)) {
    throw hrError('BAD_USER_INPUT', `Please select a valid ${label}.`);
  }
}

function datesBetween(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  for (let cursor = startDate; cursor <= endDate; cursor = addCalendarDays(cursor, 1)) {
    dates.push(cursor);
  }
  return dates;
}

async function requireJob(jobId: string) {
  const job = jobId ? await Jobs.findOneAsync(jobId) : null;
  if (!job) throw hrError('BAD_USER_INPUT', 'Please select a valid job.');
  return job as { _id: string; name: string };
}

const karachiDate = (value?: Date | string | null) =>
  value ? formatKarachiDate(new Date(value)) : null;

/**
 * Whether the person is employed on a date: a current or past employee
 * whose employment covers it. Records from before the lifecycle have no
 * status; a current employee among them counts as employed.
 */
export function isEmployedOn(person: PersonDocument, date: string) {
  const data = person.employeeData;
  const status =
    data?.employmentStatus ??
    (person.isEmployee ? EmploymentStatus.CONFIRMED : null);
  if (!status) return false;
  const start = karachiDate(data?.employmentStartDate);
  const end = karachiDate(data?.employmentEndDate);
  if (start && start > date) return false;
  if (end && end < date) return false;
  return status !== EmploymentStatus.EXITED || !!end;
}

/** Whether the person works on a weekday. No working days means every day. */
export function worksOn(person: PersonDocument, weekday: DayOfWeek) {
  const days = (person.employeeData?.workingDays ?? []).filter(Boolean);
  return days.length === 0 || days.includes(weekday);
}

const personName = (people: Map<string, PersonDocument>, id: string) =>
  people.get(id)?.sharedData?.name || '';

async function loadPeople(ids: string[]) {
  const unique = uniqueIds(ids);
  if (unique.length === 0) return new Map<string, PersonDocument>();
  const people = (await People.find({
    _id: { $in: unique },
  }).fetchAsync()) as PersonDocument[];
  return new Map(people.map(person => [person._id, person]));
}

/** Everything needed to work out a job's roster over a range of dates. */
interface RosterContext {
  jobId: string;
  homePeople: PersonDocument[];
  people: Map<string, PersonDocument>;
}

async function loadRosterContext(jobId: string): Promise<RosterContext> {
  const homePeople = (await People.find({
    'employeeData.jobId': jobId,
  }).fetchAsync()) as PersonDocument[];

  return {
    jobId,
    homePeople,
    people: new Map(homePeople.map(person => [person._id, person])),
  };
}

/** The job's employees who work on a date. */
function homeRoster(context: RosterContext, date: string) {
  const weekday = dayOfWeek(date);
  return context.homePeople.filter(
    person => isEmployedOn(person, date) && worksOn(person, weekday)
  );
}

/** The roster for a date that is not locked yet. */
function composeRoster(context: RosterContext, date: string): RosterEntry[] {
  return homeRoster(context, date)
    .map(person => ({
      employeeId: person._id,
      name: personName(context.people, person._id),
    }))
    .sort(byName);
}

/**
 * Writes the locked roster for every date in the range up to today that has
 * none yet, when anyone is on it. Dates after today are ignored: they can
 * still change.
 */
export async function lockJobDays(jobId: string, fromDate: string, toDate: string) {
  const today = todayInKarachi();
  const lastDate = toDate > today ? today : toDate;
  if (fromDate > lastDate) return;

  const existing = (await EmployeeDayAttendances.find(
    { jobId, date: { $gte: fromDate, $lte: lastDate } },
    { fields: { date: 1 } }
  ).fetchAsync()) as Array<{ date: string }>;
  const lockedDates = new Set(existing.map(record => record.date));
  const pending = datesBetween(fromDate, lastDate).filter(
    date => !lockedDates.has(date)
  );
  if (pending.length === 0) return;

  const context = await loadRosterContext(jobId);
  for (const date of pending) {
    const employees = composeRoster(context, date);
    if (employees.length === 0) continue;
    try {
      await EmployeeDayAttendances.insertAsync({
        jobId,
        date,
        employees,
        createdAt: new Date(),
      });
    } catch (error) {
      // Locked concurrently. Inside a transaction the error has already
      // aborted it, so it must propagate (the driver retries the transaction).
      if (!isDuplicateKey(error) || isInTransaction()) throw error;
    }
  }
}

/**
 * Locks today's roster of each job before a change to an employee (their
 * job, working days or employment), so that the change starts tomorrow.
 * Call ensureEmployeeRosterIndexes() first when inside a transaction.
 */
export async function lockTodayForJobs(jobIds: Array<string | null | undefined>) {
  if (!isInTransaction()) await ensureEmployeeRosterIndexes();
  const today = todayInKarachi();
  for (const jobId of uniqueIds(jobIds)) {
    await lockJobDays(jobId, today, today);
  }
}

/** Locks today's roster of every job. Run by a daily job just after midnight. */
export async function createTodayEmployeeDayAttendances(
  reportProgress?: (fraction: number) => Promise<void>
) {
  await ensureEmployeeRosterIndexes();
  const jobs = (await Jobs.find({}, { fields: { _id: 1 } }).fetchAsync()) as Array<{
    _id: string;
  }>;
  const today = todayInKarachi();
  for (let index = 0; index < jobs.length; index += 1) {
    await lockJobDays(jobs[index]._id, today, today);
    if (reportProgress) await reportProgress((index + 1) / jobs.length);
  }
  if (jobs.length === 0 && reportProgress) await reportProgress(1);
  return jobs.length;
}

export async function approvedLeaves(personIds: string[], startDate: string, endDate: string) {
  const ids = uniqueIds(personIds);
  if (ids.length === 0) return [] as LeaveDocument[];
  return (await LeaveRequests.find({
    personId: { $in: ids },
    status: LeaveRequestStatus.APPROVED,
    fromDate: { $lte: endDate },
    toDate: { $gte: startDate },
  }).fetchAsync()) as unknown as LeaveDocument[];
}

export function leaveOn(leaves: LeaveDocument[], personId: string, date: string): LeaveKind | null {
  const leave = leaves.find(
    item => item.personId === personId && item.fromDate <= date && item.toDate >= date
  );
  if (!leave) return null;
  return leave.halfDay ? 'half' : 'full';
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

export interface RosterDayEmployee {
  employeeId: string;
  name: string;
  imageUrl: string | null;
  imageThumbnailUrl: string | null;
  /** On the roster, but on approved full day leave. */
  off: boolean;
  /** Approved leave covering the day. */
  leave: LeaveKind | null;
  attendance: EmployeeAttendanceStatus | null;
}

export interface RosterDay {
  date: string;
  dayOfWeek: DayOfWeek;
  locked: boolean;
  employees: RosterDayEmployee[];
}

/** A job's roster for `dayCount` days from `startDate`, locking past days. */
export async function getJobRosterDays(
  jobId: string,
  startDate: string,
  dayCount = 7
) {
  await ensureEmployeeRosterIndexes();
  await requireJob(jobId);
  assertDate(startDate, 'start date');
  const count = Math.min(Math.max(Math.trunc(dayCount) || 7, 1), MAX_DAY_COUNT);
  const endDate = addCalendarDays(startDate, count - 1);
  const today = todayInKarachi();

  await lockJobDays(jobId, startDate, endDate);

  const context = await loadRosterContext(jobId);
  const records = (await EmployeeDayAttendances.find({
    jobId,
    date: { $gte: startDate, $lte: endDate },
  }).fetchAsync()) as unknown as DayAttendanceDocument[];
  const recordByDate = new Map(records.map(record => [record.date, record]));

  const recordIds = records.flatMap(record =>
    record.employees.map(entry => entry.employeeId)
  );
  const extra = await loadPeople(recordIds.filter(id => !context.people.has(id)));
  const people = new Map([...context.people, ...extra]);

  const leaves = await approvedLeaves([...people.keys()], startDate, endDate);

  const toRow = (entry: RosterEntry, date: string): RosterDayEmployee => {
    const leave = leaveOn(leaves, entry.employeeId, date);
    return {
      employeeId: entry.employeeId,
      name: entry.name || personName(people, entry.employeeId),
      ...getPersonImageUrls(people.get(entry.employeeId)?.sharedData),
      off: leave === 'full',
      leave,
      attendance: ATTENDANCE_STATUSES.includes(entry.attendance as EmployeeAttendanceStatus)
        ? (entry.attendance as EmployeeAttendanceStatus)
        : null,
    };
  };

  const days: RosterDay[] = datesBetween(startDate, endDate).map(date => {
    const locked = date <= today;
    const onRoster = locked
      ? recordByDate.get(date)?.employees ?? []
      : composeRoster(context, date);
    const rows = onRoster.map(entry => toRow(entry, date));

    // Those on full day leave go after everyone working that day.
    return {
      date,
      dayOfWeek: dayOfWeek(date),
      locked,
      employees: [...rows.filter(row => !row.off), ...rows.filter(row => row.off)],
    };
  });

  return { jobId, startDate, days };
}

export interface PersonRosterDay {
  date: string;
  dayOfWeek: DayOfWeek;
  locked: boolean;
  /** The job whose roster the person is on that day; null when not on one. */
  jobId: string | null;
  /** Approved leave covering the day, when on the roster. */
  leave: LeaveKind | null;
  attendance: EmployeeAttendanceStatus | null;
  checkInAt: Date | null;
}

/**
 * One person's roster day. A day up to today reads the locked roster (of
 * whichever job they were on, locking their current job's day first, as the
 * job roster does); a later day is composed from their current job and
 * working days.
 */
export async function getPersonRosterDay(
  person: PersonDocument,
  date: string
): Promise<PersonRosterDay> {
  assertDate(date, 'date');
  await ensureEmployeeRosterIndexes();
  const locked = date <= todayInKarachi();
  const currentJobId = person.employeeData?.jobId ?? null;

  let jobId: string | null = null;
  let entry: RosterEntry | null = null;
  if (locked) {
    if (currentJobId) await lockJobDays(currentJobId, date, date);
    const record = (await EmployeeDayAttendances.findOneAsync({
      date,
      'employees.employeeId': person._id,
    })) as unknown as DayAttendanceDocument | undefined;
    entry = record?.employees.find(item => item.employeeId === person._id) ?? null;
    jobId = entry ? record!.jobId : null;
  } else if (
    currentJobId &&
    isEmployedOn(person, date) &&
    worksOn(person, dayOfWeek(date))
  ) {
    jobId = currentJobId;
    entry = { employeeId: person._id, name: '' };
  }

  const leaves = entry ? await approvedLeaves([person._id], date, date) : [];
  return {
    date,
    dayOfWeek: dayOfWeek(date),
    locked,
    jobId,
    leave: entry ? leaveOn(leaves, person._id, date) : null,
    attendance: ATTENDANCE_STATUSES.includes(entry?.attendance as EmployeeAttendanceStatus)
      ? (entry!.attendance as EmployeeAttendanceStatus)
      : null,
    checkInAt: entry?.checkInAt ?? null,
  };
}

/** Whether a job has roster history, which keeps it from being deleted. */
export async function jobHasRosterHistory(jobId: string) {
  const count = await EmployeeDayAttendances.find({
    jobId,
    'employees.0': { $exists: true },
  }).countAsync();
  return count > 0;
}

/** Removes a job's empty roster days, when the job is deleted. */
export async function removeJobRoster(jobId: string) {
  await EmployeeDayAttendances.removeAsync({ jobId });
}
