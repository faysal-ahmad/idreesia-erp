import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  EmploymentStatus,
  LeaveRequestStatus,
} from 'meteor/idreesia-common/constants/hr/employment';
import {
  isInTransaction,
  runInTransaction,
} from 'meteor/idreesia-common/server/collections';
import {
  People,
  type PersonDocument,
} from 'meteor/idreesia-common/server/collections/common';
import {
  EmployeeDayAttendances,
  EmployeeDayOverrides,
  Jobs,
  LeaveRequests,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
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
 * day) while employed. Future days can be changed per day: employees added
 * (from any job, which takes them off their own job that day) or given the
 * day off (EmployeeDayOverrides). At the start of each day the roster for
 * that day is written to EmployeeDayAttendances and locked. Attendance on a
 * locked day is recorded there by the attendance kiosk (not by HR). Approved
 * leave (managed on the Leaves page) is shown, read live for every day.
 */

interface UserRef {
  _id: string;
}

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

interface OverrideDocument {
  _id: string;
  jobId: string;
  date: string;
  addedEmployeeIds?: string[] | null;
  absentEmployeeIds?: string[] | null;
}

export interface RosterEntry {
  employeeId: string;
  name: string;
  addedForDay: boolean;
  attendance?: EmployeeAttendanceStatus | null;
  attendanceUpdatedAt?: Date | null;
  attendanceUpdatedBy?: string | null;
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
  const overrides = EmployeeDayOverrides.rawCollection();
  await overrides.createIndex({ jobId: 1, date: 1 }, { unique: true });
  await overrides.createIndex({ date: 1, addedEmployeeIds: 1 });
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

const overrideIds = (override?: OverrideDocument) => {
  const added = uniqueIds(override?.addedEmployeeIds);
  const absent = uniqueIds(override?.absentEmployeeIds).filter(
    id => !added.includes(id)
  );
  return { added, absent };
};

/** Everything needed to work out a job's roster over a range of dates. */
interface RosterContext {
  jobId: string;
  homePeople: PersonDocument[];
  people: Map<string, PersonDocument>;
  overrideByDate: Map<string, OverrideDocument>;
  // date → employee id → the job they were added to that day, for this job's
  // employees added to another job.
  movedAway: Map<string, Map<string, string>>;
}

async function loadRosterContext(
  jobId: string,
  startDate: string,
  endDate: string
): Promise<RosterContext> {
  const range = { $gte: startDate, $lte: endDate };
  const homePeople = (await People.find({
    'employeeData.jobId': jobId,
  }).fetchAsync()) as PersonDocument[];
  const homeIds = homePeople.map(person => person._id);

  const overrides = (await EmployeeDayOverrides.find({
    jobId,
    date: range,
  }).fetchAsync()) as unknown as OverrideDocument[];
  const elsewhere = homeIds.length
    ? ((await EmployeeDayOverrides.find({
        jobId: { $ne: jobId },
        date: range,
        addedEmployeeIds: { $in: homeIds },
      }).fetchAsync()) as unknown as OverrideDocument[])
    : [];

  const movedAway = new Map<string, Map<string, string>>();
  elsewhere.forEach(override => {
    const byEmployee = movedAway.get(override.date) ?? new Map<string, string>();
    uniqueIds(override.addedEmployeeIds)
      .filter(id => homeIds.includes(id))
      .forEach(id => byEmployee.set(id, override.jobId));
    movedAway.set(override.date, byEmployee);
  });

  const people = new Map(homePeople.map(person => [person._id, person]));
  const others = await loadPeople(
    overrides
      .flatMap(override => uniqueIds(override.addedEmployeeIds))
      .filter(id => !people.has(id))
  );
  others.forEach((person, id) => people.set(id, person));

  return {
    jobId,
    homePeople,
    people,
    overrideByDate: new Map(overrides.map(override => [override.date, override])),
    movedAway,
  };
}

/** The job's own employees who would work on a date, before any change. */
function homeRoster(context: RosterContext, date: string) {
  const weekday = dayOfWeek(date);
  return context.homePeople.filter(
    person => isEmployedOn(person, date) && worksOn(person, weekday)
  );
}

/** The roster for a date that is not locked yet. */
function composeRoster(context: RosterContext, date: string): RosterEntry[] {
  const { added, absent } = overrideIds(context.overrideByDate.get(date));
  const moved = context.movedAway.get(date);
  const entries = new Map<string, RosterEntry>();

  homeRoster(context, date).forEach(person => {
    if (absent.includes(person._id) || moved?.has(person._id)) return;
    entries.set(person._id, {
      employeeId: person._id,
      name: personName(context.people, person._id),
      addedForDay: false,
    });
  });

  added.forEach(id => {
    const person = context.people.get(id);
    if (!person || !isEmployedOn(person, date)) return;
    const existing = entries.get(id);
    if (existing) {
      existing.addedForDay = true;
      return;
    }
    entries.set(id, {
      employeeId: id,
      name: personName(context.people, id),
      addedForDay: true,
    });
  });

  return [...entries.values()].sort(byName);
}

/**
 * Writes the locked roster for every date in the range up to today that has
 * none yet, when anyone is on it or the day was changed. Dates after today
 * are ignored: they can still change.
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

  const context = await loadRosterContext(jobId, fromDate, lastDate);
  for (const date of pending) {
    const employees = composeRoster(context, date);
    if (employees.length === 0 && !context.overrideByDate.has(date)) continue;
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
  addedForDay: boolean;
  /** Normally on the roster, but off for the day (or moved to another job). */
  off: boolean;
  /** The job they were moved to for the day, when off for that reason. */
  movedToJobName: string | null;
  /** Approved leave covering the day. */
  leave: LeaveKind | null;
  attendance: EmployeeAttendanceStatus | null;
}

export interface RosterDay {
  date: string;
  dayOfWeek: DayOfWeek;
  locked: boolean;
  employees: RosterDayEmployee[];
  addedEmployeeIds: string[];
  absentEmployeeIds: string[];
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

  const context = await loadRosterContext(jobId, startDate, endDate);
  const records = (await EmployeeDayAttendances.find({
    jobId,
    date: { $gte: startDate, $lte: endDate },
  }).fetchAsync()) as unknown as DayAttendanceDocument[];
  const recordByDate = new Map(records.map(record => [record.date, record]));

  const recordIds = records.flatMap(record =>
    record.employees.map(entry => entry.employeeId)
  );
  const absentIds = [...context.overrideByDate.values()].flatMap(override =>
    uniqueIds(override.absentEmployeeIds)
  );
  const extra = await loadPeople(
    [...recordIds, ...absentIds].filter(id => !context.people.has(id))
  );
  const people = new Map([...context.people, ...extra]);

  const movedJobIds = uniqueIds(
    [...context.movedAway.values()].flatMap(byEmployee => [...byEmployee.values()])
  );
  const movedJobs = (await Jobs.find({ _id: { $in: movedJobIds } }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  const jobName = new Map(movedJobs.map(job => [job._id, job.name]));

  const leaves = await approvedLeaves([...people.keys()], startDate, endDate);

  const toRow = (
    entry: { employeeId: string; name?: string; addedForDay?: boolean; attendance?: string | null },
    date: string,
    off: boolean,
    movedToJobName: string | null = null
  ): RosterDayEmployee => ({
    employeeId: entry.employeeId,
    name: entry.name || personName(people, entry.employeeId),
    ...getPersonImageUrls(people.get(entry.employeeId)?.sharedData),
    addedForDay: !!entry.addedForDay,
    off,
    movedToJobName,
    leave: leaveOn(leaves, entry.employeeId, date),
    attendance: ATTENDANCE_STATUSES.includes(entry.attendance as EmployeeAttendanceStatus)
      ? (entry.attendance as EmployeeAttendanceStatus)
      : null,
  });

  const days: RosterDay[] = datesBetween(startDate, endDate).map(date => {
    const locked = date <= today;
    const override = context.overrideByDate.get(date);
    const { added, absent } = overrideIds(override);
    const moved = context.movedAway.get(date);

    const onRoster = locked
      ? recordByDate.get(date)?.employees ?? []
      : composeRoster(context, date);
    const listed = new Set(onRoster.map(entry => entry.employeeId));
    const rows = onRoster.map(entry => toRow(entry, date, false));

    // Who is normally on the roster but not that day.
    const offRows: RosterDayEmployee[] = [];
    absent.forEach(id => {
      if (listed.has(id)) return;
      listed.add(id);
      offRows.push(toRow({ employeeId: id }, date, true));
    });
    if (!locked) {
      homeRoster(context, date).forEach(person => {
        const movedTo = moved?.get(person._id);
        if (!movedTo || listed.has(person._id)) return;
        listed.add(person._id);
        offRows.push(
          toRow({ employeeId: person._id }, date, true, jobName.get(movedTo) ?? null)
        );
      });
    }

    return {
      date,
      dayOfWeek: dayOfWeek(date),
      locked,
      employees: [...rows, ...offRows.sort(byName)],
      addedEmployeeIds: added,
      absentEmployeeIds: absent,
    };
  });

  return { jobId, startDate, days };
}

// ---------------------------------------------------------------------------
// Changes
// ---------------------------------------------------------------------------

/** Adds employees to, or gives them the day off from, a job's future day. */
export async function setEmployeeDayOverride(args: {
  jobId: string;
  date: string;
  addedEmployeeIds?: Array<string | null> | null;
  absentEmployeeIds?: Array<string | null> | null;
  user: UserRef;
}) {
  await ensureEmployeeRosterIndexes();
  return runInTransaction(async () => {
    await requireJob(args.jobId);
    assertDate(args.date, 'date');
    if (args.date <= todayInKarachi()) {
      throw hrError(
        'BAD_USER_INPUT',
        'Only future days can be changed. The roster for today is locked.'
      );
    }

    const added = uniqueIds(args.addedEmployeeIds);
    const absent = uniqueIds(args.absentEmployeeIds).filter(id => !added.includes(id));
    const people = await loadPeople([...added, ...absent]);
    [...added, ...absent].forEach(id => {
      const person = people.get(id);
      if (!person || person.deletedAt || !isEmployedOn(person, args.date)) {
        throw hrError(
          'BAD_USER_INPUT',
          `${person?.sharedData?.name || 'This person'} is not employed on that day.`
        );
      }
    });

    if (added.length > 0) {
      const clash = (await EmployeeDayOverrides.findOneAsync({
        jobId: { $ne: args.jobId },
        date: args.date,
        addedEmployeeIds: { $in: added },
      })) as OverrideDocument | undefined;
      if (clash) {
        const job = (await Jobs.findOneAsync(clash.jobId)) as { name?: string } | undefined;
        const id = added.find(item => uniqueIds(clash.addedEmployeeIds).includes(item));
        throw hrError(
          'CONFLICT',
          `${personName(people, id as string) || 'An employee'} is already added to ${
            job?.name ?? 'another job'
          } on that day.`
        );
      }
    }

    const selector = { jobId: args.jobId, date: args.date };
    const existing = (await EmployeeDayOverrides.findOneAsync(selector)) as
      | OverrideDocument
      | undefined;
    const now = new Date();
    const values = { addedEmployeeIds: added, absentEmployeeIds: absent };

    if (added.length === 0 && absent.length === 0) {
      if (!existing) return true;
      await EmployeeDayOverrides.removeAsync(existing._id);
      await createAuditLog({
        entityId: existing._id,
        entityType: EntityType.HR_EMPLOYEE_DAY_OVERRIDE,
        operationType: OperationType.DELETE,
        operationBy: args.user._id,
        operationTime: now,
      });
    } else if (existing) {
      await EmployeeDayOverrides.updateAsync(existing._id, {
        $set: { ...values, updatedAt: now, updatedBy: args.user._id },
      });
      await createAuditLog(
        {
          entityId: existing._id,
          entityType: EntityType.HR_EMPLOYEE_DAY_OVERRIDE,
          operationType: OperationType.UPDATE,
          operationBy: args.user._id,
          operationTime: now,
          auditValues: values,
        },
        existing as unknown as Record<string, unknown>
      );
    } else {
      const doc = {
        ...selector,
        ...values,
        createdAt: now,
        createdBy: args.user._id,
        updatedAt: now,
        updatedBy: args.user._id,
      };
      const _id = await EmployeeDayOverrides.insertAsync(doc);
      await createAuditLog({
        entityId: _id,
        entityType: EntityType.HR_EMPLOYEE_DAY_OVERRIDE,
        operationType: OperationType.CREATE,
        operationBy: args.user._id,
        operationTime: now,
        auditValues: doc,
      });
    }
    return true;
  });
}

/** Whether a job has roster history, which keeps it from being deleted. */
export async function jobHasRosterHistory(jobId: string) {
  const count = await EmployeeDayAttendances.find({
    jobId,
    'employees.0': { $exists: true },
  }).countAsync();
  return count > 0;
}

/** Removes a job's empty roster days and changes, when the job is deleted. */
export async function removeJobRoster(jobId: string) {
  await EmployeeDayAttendances.removeAsync({ jobId });
  await EmployeeDayOverrides.removeAsync({ jobId });
}
