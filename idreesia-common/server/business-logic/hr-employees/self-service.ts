import {
  EmploymentEventType,
  LeaveRequestStatus,
  type EmploymentStatusValue,
  type WorkingDay,
} from 'meteor/idreesia-common/constants/hr/employment';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  People,
  type PersonDocument,
} from 'meteor/idreesia-common/server/collections/common';
import {
  EmploymentEvents,
  Jobs,
  LeaveAdjustments,
  LeaveRequests,
  LeaveTypes,
} from 'meteor/idreesia-common/server/collections/hr';

import { getPersonImageUrls } from '../common/person-images';
import {
  formatKarachiDate,
  karachiMinutesOfDay,
  type DayOfWeek,
} from '../hr-common/duty-planning-dates';
import { hrError } from '../hr-common/errors';
import {
  getPersonRosterDay,
  type EmployeeAttendanceStatus,
  type LeaveKind,
} from './employee-roster';
import { getEmploymentStatus } from './employment-lifecycle';
import {
  cancelLeaveRequest,
  createLeaveRequest,
  getLeaveBalances,
  type LeaveBalance,
} from './leaves';

/*
 * Employee self-service (the mobile app's My Employment Info): a current
 * employee's own employment, attendance and leave. Everything is read or
 * changed for the signed-in user's own person, never for a person the caller
 * names. Bank details and the card are never returned. A user who isn't a
 * current employee gets nothing and can change nothing.
 */

export interface SelfServiceUser {
  _id?: string | null;
  personId?: string | null;
}

/** The user's person when they are a current employee, else null. */
export async function getCurrentEmployeePerson(
  user: SelfServiceUser | null | undefined
): Promise<PersonDocument | null> {
  if (!user?.personId) return null;
  const person = (await People.findOneAsync(user.personId)) as PersonDocument | undefined;
  if (!person || person.deletedAt || !person.isEmployee) return null;
  return person;
}

export async function isCurrentEmployee(user: SelfServiceUser | null | undefined) {
  return (await getCurrentEmployeePerson(user)) != null;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

interface JobDoc {
  _id: string;
  name: string;
  startTime?: string | Date | null;
  endTime?: string | Date | null;
}

export const karachiDate = (value?: Date | string | null) =>
  value ? formatKarachiDate(new Date(value)) : null;

const pad = (value: number) => String(value).padStart(2, '0');

/** "09:00 am", the job's time of day in Karachi. */
function formatTimeOfDay(value?: string | Date | null) {
  const minutes = karachiMinutesOfDay(value);
  if (minutes == null) return null;
  const hours = Math.floor(minutes / 60);
  return `${pad(hours % 12 || 12)}:${pad(minutes % 60)} ${hours < 12 ? 'am' : 'pm'}`;
}

export async function loadJobs(ids: Array<string | null | undefined>) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (unique.length === 0) return new Map<string, JobDoc>();
  const jobs = (await Jobs.find({ _id: { $in: unique } }).fetchAsync()) as unknown as JobDoc[];
  return new Map(jobs.map(job => [job._id, job]));
}

/** Names of the users who acted on something: their person's name, else their own. */
export async function userNames(ids: Array<string | null | undefined>) {
  const unique = [...new Set(ids.filter((id): id is string => !!id))];
  if (unique.length === 0) return new Map<string, string>();
  const users = (await Users.find({ _id: { $in: unique } }).fetchAsync()) as Array<{
    _id: string;
    personId?: string | null;
    displayName?: string | null;
    username?: string | null;
  }>;
  const personIds = users.map(user => user.personId).filter((id): id is string => !!id);
  const people = personIds.length
    ? ((await People.find({ _id: { $in: personIds } }).fetchAsync()) as PersonDocument[])
    : [];
  const personNames = new Map(people.map(person => [person._id, person.sharedData?.name]));
  return new Map(
    users.map(user => [
      user._id,
      (user.personId && personNames.get(user.personId)) || user.displayName || user.username || '',
    ])
  );
}

// ---------------------------------------------------------------------------
// Employment details
// ---------------------------------------------------------------------------

export interface MyEmploymentDetails {
  personId: string;
  name: string;
  imageUrl: string | null;
  imageThumbnailUrl: string | null;
  employmentStatus: EmploymentStatusValue | null;
  jobName: string | null;
  jobStartTime: string | null;
  jobEndTime: string | null;
  employmentStartDate: string | null;
  probationEndDate: string | null;
  confirmationDate: string | null;
  reportsToName: string | null;
  /** The days they work; empty means every day. */
  workingDays: WorkingDay[];
}

export async function getMyEmploymentDetails(
  user: SelfServiceUser | null | undefined
): Promise<MyEmploymentDetails | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const data = person.employeeData ?? {};
  const [jobs, reportsTo] = await Promise.all([
    loadJobs([data.jobId]),
    data.reportsToPersonId
      ? (People.findOneAsync(data.reportsToPersonId) as Promise<PersonDocument | undefined>)
      : null,
  ]);
  const job = data.jobId ? jobs.get(data.jobId) : undefined;

  return {
    personId: person._id,
    name: person.sharedData?.name ?? '',
    ...getPersonImageUrls(person.sharedData),
    employmentStatus: getEmploymentStatus(person),
    jobName: job?.name ?? null,
    jobStartTime: formatTimeOfDay(job?.startTime),
    jobEndTime: formatTimeOfDay(job?.endTime),
    employmentStartDate: karachiDate(data.employmentStartDate),
    probationEndDate: karachiDate(data.probationEndDate),
    confirmationDate: karachiDate(data.confirmationDate),
    reportsToName: reportsTo?.sharedData?.name ?? null,
    workingDays: ((data.workingDays ?? []) as WorkingDay[]).filter(Boolean),
  };
}

export interface MyEmploymentEvent {
  _id: string;
  eventType: string;
  effectiveDate: string | null;
  /** The job joined or moved to. */
  jobName: string | null;
  /** For a job change, the job moved from. */
  fromJobName: string | null;
  exitReason: string | null;
}

/** The employment history, newest first. Pay changes are left out. */
export async function listMyEmploymentEvents(
  user: SelfServiceUser | null | undefined
): Promise<MyEmploymentEvent[]> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return [];
  const events = (await EmploymentEvents.find(
    { personId: person._id, eventType: { $ne: EmploymentEventType.PAY_CHANGED } },
    { sort: { effectiveDate: -1, createdAt: -1 } }
  ).fetchAsync()) as Array<{
    _id: string;
    eventType: string;
    effectiveDate?: Date | null;
    exitReason?: string | null;
    details?: { jobId?: string | null; fromJobId?: string | null; toJobId?: string | null } | null;
  }>;

  const toJobId = (event: (typeof events)[number]) =>
    event.details?.toJobId ?? event.details?.jobId ?? null;
  const jobs = await loadJobs(
    events.flatMap(event => [toJobId(event), event.details?.fromJobId])
  );
  const jobName = (id?: string | null) => (id ? jobs.get(id)?.name ?? null : null);

  return events.map(event => ({
    _id: event._id,
    eventType: event.eventType,
    effectiveDate: karachiDate(event.effectiveDate),
    jobName: jobName(toJobId(event)),
    fromJobName: jobName(event.details?.fromJobId),
    exitReason: event.exitReason ?? null,
  }));
}

// ---------------------------------------------------------------------------
// Attendance
// ---------------------------------------------------------------------------

export interface MyAttendanceDay {
  date: string;
  dayOfWeek: DayOfWeek;
  /** Today or earlier: the roster is fixed. */
  locked: boolean;
  /** On a job's roster that day (not an off day). */
  onRoster: boolean;
  jobName: string | null;
  jobStartTime: string | null;
  jobEndTime: string | null;
  leave: LeaveKind | null;
  /** Recorded by the attendance kiosk. */
  attendance: EmployeeAttendanceStatus | null;
  checkInAt: Date | null;
}

export async function getMyAttendanceDay(
  user: SelfServiceUser | null | undefined,
  date: string
): Promise<MyAttendanceDay | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const day = await getPersonRosterDay(person, date);
  const job = day.jobId ? (await loadJobs([day.jobId])).get(day.jobId) : undefined;
  return {
    date: day.date,
    dayOfWeek: day.dayOfWeek,
    locked: day.locked,
    onRoster: day.jobId != null,
    jobName: job?.name ?? null,
    jobStartTime: formatTimeOfDay(job?.startTime),
    jobEndTime: formatTimeOfDay(job?.endTime),
    leave: day.leave,
    attendance: day.attendance,
    checkInAt: day.checkInAt,
  };
}

// ---------------------------------------------------------------------------
// Leave
// ---------------------------------------------------------------------------

export interface MyLeaveRequest {
  _id: string;
  leaveTypeName: string;
  fromDate: string;
  toDate: string;
  halfDay: boolean;
  days: number;
  reason: string | null;
  status: string;
  createdAt: Date | null;
  approvedAt: Date | null;
  approvedByName: string | null;
  rejectedAt: Date | null;
  rejectedByName: string | null;
  rejectionReason: string | null;
  cancelledAt: Date | null;
  cancelledByName: string | null;
}

export interface MyLeaveAdjustment {
  _id: string;
  leaveTypeName: string;
  year: number;
  days: number;
  reason: string | null;
  createdAt: Date | null;
}

export interface MyLeave {
  year: number;
  balances: LeaveBalance[];
  requests: MyLeaveRequest[];
  adjustments: MyLeaveAdjustment[];
}

interface LeaveRequestDoc {
  _id: string;
  personId: string;
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null;
  days: number;
  reason?: string | null;
  status: string;
  createdAt?: Date | null;
  approvedAt?: Date | null;
  approvedBy?: string | null;
  rejectedAt?: Date | null;
  rejectedBy?: string | null;
  rejectionReason?: string | null;
  cancelledAt?: Date | null;
  cancelledBy?: string | null;
}

async function leaveTypeNames(ids: string[]) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) return new Map<string, string>();
  const types = (await LeaveTypes.find({ _id: { $in: unique } }).fetchAsync()) as Array<{
    _id: string;
    name: string;
  }>;
  return new Map(types.map(type => [type._id, type.name]));
}

async function toMyLeaveRequests(requests: LeaveRequestDoc[]): Promise<MyLeaveRequest[]> {
  const [types, names] = await Promise.all([
    leaveTypeNames(requests.map(request => request.leaveTypeId)),
    userNames(
      requests.flatMap(request => [request.approvedBy, request.rejectedBy, request.cancelledBy])
    ),
  ]);
  const nameOf = (id?: string | null) => (id ? names.get(id) || null : null);
  return requests.map(request => ({
    _id: request._id,
    leaveTypeName: types.get(request.leaveTypeId) ?? '',
    fromDate: request.fromDate,
    toDate: request.toDate,
    halfDay: !!request.halfDay,
    days: Number(request.days),
    reason: request.reason ?? null,
    status: request.status,
    createdAt: request.createdAt ?? null,
    approvedAt: request.approvedAt ?? null,
    approvedByName: nameOf(request.approvedBy),
    rejectedAt: request.rejectedAt ?? null,
    rejectedByName: nameOf(request.rejectedBy),
    rejectionReason: request.rejectionReason ?? null,
    cancelledAt: request.cancelledAt ?? null,
    cancelledByName: nameOf(request.cancelledBy),
  }));
}

function assertYear(year: number) {
  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    throw hrError('BAD_USER_INPUT', 'Please select a valid year.');
  }
}

/** A year's leave: the balance of each type, the requests and HR's adjustments. */
export async function getMyLeave(
  user: SelfServiceUser | null | undefined,
  year: number
): Promise<MyLeave | null> {
  assertYear(year);
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;

  const [balances, requests, adjustments] = await Promise.all([
    getLeaveBalances(person._id, year),
    LeaveRequests.find(
      { personId: person._id, fromDate: { $gte: `${year}-01-01`, $lte: `${year}-12-31` } },
      { sort: { fromDate: -1, createdAt: -1 } }
    ).fetchAsync() as unknown as Promise<LeaveRequestDoc[]>,
    LeaveAdjustments.find(
      { personId: person._id, year },
      { sort: { createdAt: -1 } }
    ).fetchAsync() as Promise<
      Array<{ _id: string; leaveTypeId: string; year: number; days: number; reason?: string | null; createdAt?: Date | null }>
    >,
  ]);
  const types = await leaveTypeNames(adjustments.map(adjustment => adjustment.leaveTypeId));

  return {
    year,
    balances,
    requests: await toMyLeaveRequests(requests),
    adjustments: adjustments.map(adjustment => ({
      _id: adjustment._id,
      leaveTypeName: types.get(adjustment.leaveTypeId) ?? '',
      year: adjustment.year,
      days: Number(adjustment.days),
      reason: adjustment.reason ?? null,
      createdAt: adjustment.createdAt ?? null,
    })),
  };
}

/** One of the user's own leave requests; null for anyone else's. */
export async function getMyLeaveRequest(
  user: SelfServiceUser | null | undefined,
  _id: string
): Promise<MyLeaveRequest | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const request = (await LeaveRequests.findOneAsync({ _id, personId: person._id })) as
    | LeaveRequestDoc
    | undefined;
  if (!request) return null;
  const [mapped] = await toMyLeaveRequests([request]);
  return mapped;
}

/** The current employee and the user acting, or a FORBIDDEN error. */
export async function requireCurrentEmployee(user: SelfServiceUser | null | undefined) {
  const person = await getCurrentEmployeePerson(user);
  if (!person || !user?._id) {
    throw hrError('FORBIDDEN', 'Only current employees can do this.');
  }
  return { person, actingUser: { _id: user._id } };
}

export interface MyLeaveApplication {
  leaveTypeId: string;
  fromDate: string;
  toDate: string;
  halfDay?: boolean | null;
  reason: string;
}

/**
 * The employee applies for leave. It becomes the same submitted request HR
 * enters for them, with the same checks, and goes to the leave approvers.
 * Employees must give a reason.
 */
export async function applyForMyLeave(
  user: SelfServiceUser | null | undefined,
  values: MyLeaveApplication
): Promise<MyLeaveRequest | null> {
  const { person, actingUser } = await requireCurrentEmployee(user);
  if (!values.reason?.trim()) {
    throw hrError('BAD_USER_INPUT', 'Please enter the reason.');
  }
  const created = (await createLeaveRequest(
    {
      personId: person._id,
      leaveTypeId: values.leaveTypeId,
      fromDate: values.fromDate,
      toDate: values.toDate,
      halfDay: values.halfDay,
      reason: values.reason,
    },
    actingUser
  )) as LeaveRequestDoc | undefined;
  if (!created) return null;
  const [mapped] = await toMyLeaveRequests([created]);
  return mapped;
}

/**
 * The employee withdraws one of their own requests while it still waits for
 * a decision. It is cancelled, the same as when HR cancels it.
 */
export async function withdrawMyLeaveRequest(
  user: SelfServiceUser | null | undefined,
  _id: string
): Promise<MyLeaveRequest | null> {
  const { person, actingUser } = await requireCurrentEmployee(user);
  return runInTransaction(async () => {
    const request = (await LeaveRequests.findOneAsync({ _id, personId: person._id })) as
      | LeaveRequestDoc
      | undefined;
    if (!request) throw hrError('NOT_FOUND', 'Leave request not found.');
    if (request.status !== LeaveRequestStatus.SUBMITTED) {
      throw hrError(
        'CONFLICT',
        'Only a request still waiting for a decision can be withdrawn.'
      );
    }
    const cancelled = (await cancelLeaveRequest(_id, actingUser)) as unknown as
      | LeaveRequestDoc
      | undefined;
    if (!cancelled) return null;
    const [mapped] = await toMyLeaveRequests([cancelled]);
    return mapped;
  });
}
