import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyLocations,
  DutyShifts,
  EmployeeDayAttendances,
  Jobs,
} from 'meteor/idreesia-common/server/collections/hr';

import { getPersonImageUrls } from '../common/person-images';
import { hrError } from '../hr-common/errors';
import { createKioskToken, verifyKioskToken } from './kiosk-token';
import { findPersonByFaceImage } from '../common/find-person-by-face-image';
import { getKarkunDutyAttendanceSheet, type DayKarkun } from './duty-planning';
import { karachiMinutesOfDay as minutesOfDay, todayInKarachi } from '../hr-common/duty-planning-dates';
import { getEmployeeAttendanceSheet } from '../hr-employees/employee-attendance-sheet';
import {
  approvedLeaves,
  ensureEmployeeRosterIndexes,
  leaveOn,
  lockJobDays,
  type RosterEntry,
} from '../hr-employees/employee-roster';

/*
 * The attendance kiosk serves karkuns and employees alike (a person can be
 * both). A karkun's duties come from the duty day records; an employee's job
 * from the employee day records. Both are listed together as "duties": a job
 * shows as a duty with the job's name and no location or shift.
 */

export interface KioskDutyAttendance {
  // One row per duty, location and shift the karkun was on this month, and
  // per job the employee was on.
  key: string;
  dutyName: string;
  locationName: string;
  shiftName: string;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  percentage: number;
}

export interface KioskUpcomingDuty {
  key: string;
  dutyName: string;
  locationName: string;
  shiftName: string;
  // Karachi time of day, e.g. '9:00 AM'; null when the shift has no times.
  startTime: string | null;
  endTime: string | null;
  // Karachi time of day the person checked in / out today, e.g. '9:03 AM'.
  checkedInAt: string | null;
  checkedOutAt: string | null;
}

export interface KioskRecord {
  // Proves this person was just matched; the kiosk sends it back to check in or out.
  token: string;
  name: string | null;
  imageUrl: string | null;
  // The month the attendance is for, e.g. 'November'.
  monthName: string;
  attendance: KioskDutyAttendance[];
  // Today's duties that have not ended yet, by start time.
  upcomingDuties: KioskUpcomingDuty[];
}

export interface AttendanceKioskResult {
  // See findPersonByFaceImage.
  status: string;
  match: KioskRecord | null;
}

// Same Karachi month the attendance is computed for.
const currentMonthName = () =>
  new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'Asia/Karachi' }).format(
    new Date()
  );

/**
 * A karkun's attendance for the current month (Karachi time), one row per
 * duty, location and shift.
 */
export async function getKarkunMonthDutyAttendance(
  karkunId: string
): Promise<KioskDutyAttendance[]> {
  const [yyyy, mm] = todayInKarachi().split('-');
  const month = `${mm}-${yyyy}`;
  const rows = (await getKarkunDutyAttendanceSheet(karkunId)).filter(
    row => row.month === month
  );

  const duties = (await Duties.find({
    _id: { $in: [...new Set(rows.map(row => row.dutyId))] },
  }).fetchAsync()) as Array<{ _id: string; name: string }>;
  const locations = (await DutyLocations.find({
    _id: { $in: [...new Set(rows.map(row => row.locationId))] },
  }).fetchAsync()) as Array<{ _id: string; name: string }>;
  const dutyNames = new Map(duties.map(duty => [duty._id, duty.name]));
  const locationNames = new Map(locations.map(location => [location._id, location.name]));

  return rows
    .map(row => ({
      key: row._id,
      dutyName: dutyNames.get(row.dutyId) ?? '',
      locationName: locationNames.get(row.locationId) ?? '',
      shiftName: row.shiftName,
      presentCount: row.presentCount,
      lateCount: row.lateCount,
      absentCount: row.absentCount,
      percentage: row.percentage,
    }))
    .sort(
      (left, right) =>
        left.dutyName.localeCompare(right.dutyName) ||
        left.locationName.localeCompare(right.locationName) ||
        left.shiftName.localeCompare(right.shiftName)
    );
}

/** An employee's attendance for the current month (Karachi time), one row per job. */
export async function getEmployeeMonthJobAttendance(
  employeeId: string
): Promise<KioskDutyAttendance[]> {
  // The sheet locks every job's month, so skip it for a karkun who isn't an employee.
  if (!(await People.findOneAsync({ _id: employeeId, isEmployee: true }))) return [];

  const [yyyy, mm] = todayInKarachi().split('-');
  const rows = await getEmployeeAttendanceSheet({
    month: `${mm}-${yyyy}`,
    employeeIds: [employeeId],
  });
  return rows
    .map(row => ({
      key: row._id,
      dutyName: row.jobName,
      locationName: '',
      shiftName: '',
      presentCount: row.presentCount,
      lateCount: row.lateCount,
      absentCount: row.absentCount,
      percentage: row.percentage,
    }))
    .sort((left, right) => left.dutyName.localeCompare(right.dutyName));
}

const formatMinutes = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hours < 12 ? 'AM' : 'PM'}`;
};

const formatTime = (value: Date | null | undefined) => {
  const minutes = minutesOfDay(value);
  return minutes === null ? null : formatMinutes(minutes);
};

interface TodaysDuty {
  // Which day record the entry is in: a duty's (karkun) or a job's (employee).
  kind: 'duty' | 'job';
  recordId: string;
  shiftName: string;
  start: number | null;
  end: number | null;
  checkInAt: Date | null;
  checkOutAt: Date | null;
  dutyName: string;
  locationName: string;
}

/** The shifts the karkun is on duty for today, from today's locked day records. */
async function getKarkunTodaysShifts(karkunId: string, now: Date): Promise<TodaysDuty[]> {
  const records = (await DutyDayAttendances.find({
    date: todayInKarachi(now),
    'karkuns.karkunId': karkunId,
  }).fetchAsync()) as unknown as Array<
    {
      _id: string;
      dutyId: string;
      locationId: string;
      shiftId: string;
      shiftName: string;
      karkuns: Array<DayKarkun>;
    }
  >;
  if (records.length === 0) return [];

  const [duties, locations, shifts] = (await Promise.all([
    Duties.find({ _id: { $in: [...new Set(records.map(r => r.dutyId))] } }).fetchAsync(),
    DutyLocations.find({
      _id: { $in: [...new Set(records.map(r => r.locationId))] },
    }).fetchAsync(),
    DutyShifts.find({ _id: { $in: [...new Set(records.map(r => r.shiftId))] } }).fetchAsync(),
  ])) as Array<Array<{ _id: string; name: string; startTime?: string; endTime?: string }>>;
  const dutyNames = new Map(duties.map(d => [d._id, d.name]));
  const locationNames = new Map(locations.map(l => [l._id, l.name]));
  const shiftTimes = new Map(shifts.map(shift => [shift._id, shift]));

  return records.map(({ karkuns, ...record }) => {
    const shift = shiftTimes.get(record.shiftId);
    const entry = karkuns.find(karkun => karkun.karkunId === karkunId);
    return {
      kind: 'duty' as const,
      recordId: record._id,
      shiftName: record.shiftName,
      start: minutesOfDay(shift?.startTime),
      end: minutesOfDay(shift?.endTime),
      checkInAt: entry?.checkInAt ?? null,
      checkOutAt: entry?.checkOutAt ?? null,
      dutyName: dutyNames.get(record.dutyId) ?? '',
      locationName: locationNames.get(record.locationId) ?? '',
    };
  });
}

/**
 * Locks today's roster of the employee's job, in case the daily locking job
 * hasn't run yet.
 */
async function lockEmployeeToday(employeeId: string, today: string) {
  const person = (await People.findOneAsync(
    { _id: employeeId, isEmployee: true },
    { fields: { employeeData: 1 } }
  )) as { employeeData?: { jobId?: string | null } } | undefined;
  const jobId = person?.employeeData?.jobId;
  if (!jobId) return;

  await ensureEmployeeRosterIndexes();
  await lockJobDays(jobId, today, today);
}

/**
 * The jobs the employee is on the roster of today, from today's locked day
 * records. None on a full day leave: the leave takes them off the roster.
 */
async function getEmployeeTodaysJobs(employeeId: string, now: Date): Promise<TodaysDuty[]> {
  const today = todayInKarachi(now);
  await lockEmployeeToday(employeeId, today);
  const leaves = await approvedLeaves([employeeId], today, today);
  if (leaveOn(leaves, employeeId, today) === 'full') return [];

  const records = (await EmployeeDayAttendances.find({
    date: today,
    'employees.employeeId': employeeId,
  }).fetchAsync()) as unknown as Array<{
    _id: string;
    jobId: string;
    employees: RosterEntry[];
  }>;
  if (records.length === 0) return [];

  const jobs = (await Jobs.find({
    _id: { $in: [...new Set(records.map(record => record.jobId))] },
  }).fetchAsync()) as Array<{
    _id: string;
    name: string;
    startTime?: string | null;
    endTime?: string | null;
  }>;
  const jobById = new Map(jobs.map(job => [job._id, job]));

  return records.map(record => {
    const job = jobById.get(record.jobId);
    const entry = record.employees.find(employee => employee.employeeId === employeeId);
    return {
      kind: 'job' as const,
      recordId: record._id,
      shiftName: '',
      start: minutesOfDay(job?.startTime),
      end: minutesOfDay(job?.endTime),
      checkInAt: entry?.checkInAt ?? null,
      checkOutAt: entry?.checkOutAt ?? null,
      dutyName: job?.name ?? '',
      locationName: '',
    };
  });
}

/**
 * The duties (karkun shifts and employee jobs) the person has today (Karachi)
 * that still matter: not ended yet, or checked in and not yet checked out.
 * Ordered by start time; those without times come last.
 */
async function getTodaysDuties(personId: string, now: Date): Promise<TodaysDuty[]> {
  const nowMinutes = minutesOfDay(now) ?? 0;
  const duties = [
    ...(await getKarkunTodaysShifts(personId, now)),
    ...(await getEmployeeTodaysJobs(personId, now)),
  ];

  return duties
    .filter(({ start, end, checkInAt, checkOutAt }) => {
      if (checkInAt && !checkOutAt) return true;
      if (start === null || end === null) return true;
      // A shift that ends at or before it starts runs past midnight.
      const endAdjusted = end <= start ? end + 24 * 60 : end;
      return endAdjusted > nowMinutes;
    })
    .sort(
      (left, right) =>
        (left.start ?? Number.MAX_SAFE_INTEGER) - (right.start ?? Number.MAX_SAFE_INTEGER) ||
        left.dutyName.localeCompare(right.dutyName) ||
        left.shiftName.localeCompare(right.shiftName)
    );
}

export async function getUpcomingDuties(
  personId: string,
  now = new Date()
): Promise<KioskUpcomingDuty[]> {
  const duties = await getTodaysDuties(personId, now);
  return duties.map(duty => ({
    key: duty.recordId,
    dutyName: duty.dutyName,
    locationName: duty.locationName,
    shiftName: duty.shiftName,
    startTime: duty.start === null ? null : formatMinutes(duty.start),
    endTime: duty.end === null ? null : formatMinutes(duty.end),
    checkedInAt: formatTime(duty.checkInAt),
    checkedOutAt: formatTime(duty.checkOutAt),
  }));
}

/**
 * Checks the person in for the first of today's duties or jobs (by start
 * time) that has not ended and that they have not checked in to yet.
 */
export async function checkIn(personId: string, now = new Date()) {
  const duties = await getTodaysDuties(personId, now);
  const duty = duties.find(({ checkInAt }) => !checkInAt);
  if (!duty) {
    throw hrError(
      'NOT_FOUND',
      duties.length > 0
        ? 'You have already checked in for all of your duties today.'
        : 'You have no duty to check in for today.'
    );
  }
  return setCheckTime(duty, personId, 'checkInAt', now);
}

/**
 * Checks the person out of the duty or job they most recently checked in to
 * and have not checked out of yet.
 */
export async function checkOut(personId: string, now = new Date()) {
  const duties = await getTodaysDuties(personId, now);
  const duty = duties
    .filter(({ checkInAt, checkOutAt }) => checkInAt && !checkOutAt)
    .sort((left, right) => right.checkInAt!.getTime() - left.checkInAt!.getTime())[0];
  if (!duty) throw hrError('NOT_FOUND', 'You have no duty to check out of.');
  return setCheckTime(duty, personId, 'checkOutAt', now);
}

async function setCheckTime(
  duty: TodaysDuty,
  personId: string,
  field: 'checkInAt' | 'checkOutAt',
  now: Date
) {
  // Only sets a time that is not set yet, so a double tap (or two kiosks)
  // can't move an earlier check in or check out later.
  const updated =
    duty.kind === 'duty'
      ? await DutyDayAttendances.updateAsync(
          {
            _id: duty.recordId,
            karkuns: { $elemMatch: { karkunId: personId, [field]: { $exists: false } } },
          },
          { $set: { [`karkuns.$.${field}`]: now, updatedAt: now } }
        )
      : await EmployeeDayAttendances.updateAsync(
          {
            _id: duty.recordId,
            employees: {
              $elemMatch: { employeeId: personId, [field]: { $exists: false } },
            },
          },
          { $set: { [`employees.$.${field}`]: now, updatedAt: now } }
        );
  if (updated === 0) {
    throw hrError(
      'CONFLICT',
      field === 'checkInAt' ? 'You are already checked in.' : 'You are already checked out.'
    );
  }
  return now;
}

async function buildKioskRecord(
  personId: string,
  name: string | null,
  imageUrl: string | null
): Promise<KioskRecord> {
  return {
    token: createKioskToken(personId),
    name,
    imageUrl,
    monthName: currentMonthName(),
    attendance: [
      ...(await getKarkunMonthDutyAttendance(personId)),
      ...(await getEmployeeMonthJobAttendance(personId)),
    ],
    upcomingDuties: await getUpcomingDuties(personId),
  };
}

/**
 * What the public attendance kiosk shows for a face photo: the matched
 * karkun's or employee's token, name and photo, their attendance this month
 * and today's duties and job. The kiosk sends the token back to check in or out.
 */
export async function findKioskRecordByFaceImage(
  imageData: string
): Promise<AttendanceKioskResult> {
  const { status, match } = await findPersonByFaceImage(imageData);
  if (!match) return { status, match: null };

  return {
    status,
    match: await buildKioskRecord(match.personId, match.name, match.imageUrl),
  };
}

/**
 * Checks in or out the karkun or employee a token (from a match) was issued
 * for, and returns their kiosk record as it is afterwards.
 */
export async function recordKioskCheckIn(
  token: unknown,
  action: 'check-in' | 'check-out'
): Promise<KioskRecord> {
  const personId = verifyKioskToken(token);
  const person = (await People.findOneAsync({
    _id: personId,
    $or: [{ isKarkun: true }, { isEmployee: true }],
  })) as
    | {
        sharedData?: {
          name?: string | null;
          imageKey?: string | null;
          imageThumbnailKey?: string | null;
        };
      }
    | undefined;
  if (!person) throw hrError('NOT_FOUND', 'This person was not found.');

  if (action === 'check-in') await checkIn(personId);
  else await checkOut(personId);

  return buildKioskRecord(
    personId,
    person.sharedData?.name ?? null,
    getPersonImageUrls(person.sharedData).imageUrl
  );
}
