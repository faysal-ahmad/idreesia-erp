import { Random } from 'meteor/random';

import {
  People,
  type PersonDocument,
} from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyShifts,
  DutyTeamAssignments,
  Jobs,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { getPersonImageUrls } from '../common/person-images';
import { updatePerson } from '../common/people/people-mutations';
import { findMultanCityLocation } from '../common/people/picker-people';
import { searchPeople } from '../common/people/search-people';
import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { getEmployeesMonthlyAttendance } from '../hr-employees/employee-attendance-sheet';
import { getKarkunsMonthlyAttendance } from '../hr-karkuns/duty-planning';
import { securityError } from './errors';

/*
 * Security cards for Multan karkuns and current employees.
 *
 * Karkun and employee cards are used for a long time. Each carries a barcode
 * stored on the person (karkunData / employeeData). Generating a new card
 * replaces it, so the previous card stops working. Printing never generates
 * one.
 *
 * Meeting cards are printed each month for the meeting on the coming 1st and
 * thrown away after it. Their barcode is computed from the person and the
 * meeting month and never stored. They show the person's attendance in the
 * month before the meeting.
 */

export type SecurityCardKind = 'karkun' | 'employee';
export type SecurityCardType = 'meeting' | 'identity';

const SECURITY_CARD_KINDS: readonly SecurityCardKind[] = ['karkun', 'employee'];
const SECURITY_CARD_TYPES: readonly SecurityCardType[] = ['meeting', 'identity'];

// The most people one generate or print request takes.
const MAX_CARDS = 500;

interface UserRef {
  _id: string;
}

export interface SecurityCardPerson {
  _id: string;
  name: string;
  imageUrl: string | null;
  imageThumbnailUrl: string | null;
  bloodGroup: string | null;
  dutyNames: string[];
  jobName: string | null;
  cardBarcodeId: string | null;
  cardBarcodeGeneratedAt: Date | null;
}

export interface SecurityCard {
  _id: string;
  name: string;
  imageUrl: string | null;
  bloodGroup: string | null;
  roleName: string | null;
  shiftNames: string[];
  percentage: number | null;
  barcodeId: string;
}

export interface SecurityCardFilter {
  name?: string | null;
  dutyId?: string | null;
  dutyShiftId?: string | null;
  jobId?: string | null;
  card?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

const dataField = (kind: SecurityCardKind) =>
  kind === 'karkun' ? 'karkunData' : 'employeeData';

// The people each kind of card is for.
const kindSelector = (kind: SecurityCardKind) =>
  kind === 'karkun' ? { isKarkun: true } : { isEmployee: true };

function assertKind(kind: string): asserts kind is SecurityCardKind {
  if (!(SECURITY_CARD_KINDS as readonly string[]).includes(kind)) {
    throw securityError('BAD_USER_INPUT', 'Please select karkuns or employees.');
  }
}

function assertPersonIds(personIds: string[]) {
  if (personIds.length === 0) {
    throw securityError('BAD_USER_INPUT', 'Please select at least one person.');
  }
  if (personIds.length > MAX_CARDS) {
    throw securityError(
      'BAD_USER_INPUT',
      `Please select at most ${MAX_CARDS} people at a time.`
    );
  }
}

const uniqueIds = (ids: Array<string | null | undefined>) => [
  ...new Set(ids.filter((id): id is string => !!id)),
];

/**
 * Each karkun's duties and shifts, through their rostered teams (teams
 * assigned to a duty shift). A duty (and shift) narrows it to that duty (and
 * shift).
 */
async function karkunDuties(
  karkunIds: string[],
  dutyId?: string | null,
  dutyShiftId?: string | null
) {
  const result = new Map<string, { dutyNames: string[]; shiftNames: string[] }>();
  if (karkunIds.length === 0) return result;

  const teams = (await Teams.find({
    'members.karkunId': { $in: karkunIds },
    ...(dutyId ? { dutyId } : {}),
  }).fetchAsync()) as Array<{
    _id: string;
    dutyId?: string | null;
    members?: Array<{ karkunId: string }> | null;
  }>;
  const assignments = (await DutyTeamAssignments.find({
    teamId: { $in: teams.map(team => team._id) },
    ...(dutyShiftId ? { shiftId: dutyShiftId } : {}),
  }).fetchAsync()) as Array<{ teamId: string; shiftId: string }>;

  const duties = new Map(
    (
      (await Duties.find({
        _id: { $in: uniqueIds(teams.map(team => team.dutyId)) },
      }).fetchAsync()) as Array<{ _id: string; name: string }>
    ).map(duty => [duty._id, duty.name])
  );
  const shifts = new Map(
    (
      (await DutyShifts.find({
        _id: { $in: uniqueIds(assignments.map(assignment => assignment.shiftId)) },
      }).fetchAsync()) as Array<{ _id: string; name: string }>
    ).map(shift => [shift._id, shift.name])
  );
  const rosteredTeamIds = new Set(assignments.map(assignment => assignment.teamId));
  const teamShifts = new Map<string, string[]>();
  for (const assignment of assignments) {
    const name = shifts.get(assignment.shiftId);
    if (!name) continue;
    teamShifts.set(assignment.teamId, [...(teamShifts.get(assignment.teamId) ?? []), name]);
  }

  const wanted = new Set(karkunIds);
  for (const team of teams) {
    // Only rostered teams count (with a shift, only teams on that shift).
    if (!rosteredTeamIds.has(team._id)) continue;
    const dutyName = team.dutyId ? duties.get(team.dutyId) : undefined;
    for (const member of team.members ?? []) {
      if (!wanted.has(member.karkunId)) continue;
      const entry = result.get(member.karkunId) ?? { dutyNames: [], shiftNames: [] };
      if (dutyName && !entry.dutyNames.includes(dutyName)) entry.dutyNames.push(dutyName);
      for (const shiftName of teamShifts.get(team._id) ?? []) {
        if (!entry.shiftNames.includes(shiftName)) entry.shiftNames.push(shiftName);
      }
      result.set(member.karkunId, entry);
    }
  }
  for (const entry of result.values()) {
    entry.dutyNames.sort((left, right) => left.localeCompare(right));
  }
  return result;
}

/** Job name by job id; printed cards prefer the job's Urdu name when set. */
async function jobNames(people: PersonDocument[], preferUrdu = false) {
  const jobIds = uniqueIds(people.map(person => person.employeeData?.jobId));
  const jobs = (await Jobs.find({ _id: { $in: jobIds } }).fetchAsync()) as Array<{
    _id: string;
    name: string;
    urduName?: string | null;
  }>;
  return new Map(
    jobs.map(job => [job._id, (preferUrdu && job.urduName?.trim()) || job.name])
  );
}

async function toCardPeople(
  kind: SecurityCardKind,
  people: PersonDocument[]
): Promise<SecurityCardPerson[]> {
  const duties =
    kind === 'karkun'
      ? await karkunDuties(people.map(person => person._id))
      : new Map<string, { dutyNames: string[] }>();
  const jobs = kind === 'employee' ? await jobNames(people) : new Map<string, string>();
  return people.map(person => {
    const data = person[dataField(kind)];
    return {
      _id: person._id,
      name: person.sharedData?.name ?? '',
      ...getPersonImageUrls(person.sharedData),
      bloodGroup: person.sharedData?.bloodGroup ?? null,
      dutyNames: duties.get(person._id)?.dutyNames ?? [],
      jobName: jobs.get(person.employeeData?.jobId) ?? null,
      cardBarcodeId: data?.cardBarcodeId ?? null,
      cardBarcodeGeneratedAt: data?.cardBarcodeGeneratedAt ?? null,
    };
  });
}

/**
 * Karkuns on the duty roster: members of a team assigned to a duty shift,
 * narrowed to a duty (and shift) when given. A shift has one assignment at a
 * time, so every assignment is current (or starts tomorrow).
 */
async function rosteredKarkunIds(dutyId?: string | null, dutyShiftId?: string | null) {
  const assignments = (await DutyTeamAssignments.find(
    {
      ...(dutyId ? { dutyId } : {}),
      ...(dutyShiftId ? { shiftId: dutyShiftId } : {}),
    },
    { fields: { teamId: 1 } }
  ).fetchAsync()) as Array<{ teamId: string }>;
  const teams = (await Teams.find(
    { _id: { $in: uniqueIds(assignments.map(assignment => assignment.teamId)) } },
    { fields: { members: 1 } }
  ).fetchAsync()) as Array<{ members?: Array<{ karkunId: string }> | null }>;
  return uniqueIds(
    teams.flatMap(team => (team.members ?? []).map(member => member.karkunId))
  );
}

/**
 * A page of Multan karkuns on the duty roster who are not employees, or of
 * current Multan employees, for cards.
 */
export async function searchSecurityCardPeople(
  kind: SecurityCardKind,
  filter: SecurityCardFilter = {}
) {
  assertKind(kind);
  const multanCity = await findMultanCityLocation();
  if (!multanCity) return { data: [], totalResults: 0 };

  const { card, dutyId, dutyShiftId, jobId, name, pageIndex, pageSize } = filter;
  const params =
    kind === 'karkun'
      ? {
          name,
          karkunCard: card,
          personIds: await rosteredKarkunIds(dutyId, dutyShiftId),
        }
      : { name, jobId, employeeCard: card };
  const result = (await searchPeople(
    { ...params, pageIndex, pageSize, cityLocationId: multanCity._id },
    kind === 'karkun'
      ? { includeKarkuns: true, includeEmployees: false }
      : { includeEmployees: true }
  )) as { data: PersonDocument[]; totalResults: number };

  return {
    data: await toCardPeople(kind, result.data),
    totalResults: result.totalResults,
  };
}

async function findKindPeople(kind: SecurityCardKind, personIds: string[]) {
  const ids = uniqueIds(personIds);
  const people = (await People.find({
    _id: { $in: ids },
    deletedAt: { $exists: false },
    ...kindSelector(kind),
  }).fetchAsync()) as PersonDocument[];
  if (people.length !== ids.length) {
    throw securityError(
      'NOT_FOUND',
      kind === 'karkun' ? 'Karkun not found.' : 'Employee not found.'
    );
  }
  return people;
}

/**
 * Gives each person a new card barcode, replacing the stored one so their
 * previous card stops working.
 */
export async function generateSecurityCards(
  kind: SecurityCardKind,
  personIds: string[],
  user: UserRef
): Promise<SecurityCardPerson[]> {
  assertKind(kind);
  assertPersonIds(personIds);
  const people = await findKindPeople(kind, personIds);

  const updated: PersonDocument[] = [];
  for (const person of people) {
    const result = await updatePerson(
      {
        _id: person._id,
        [dataField(kind)]: {
          cardBarcodeId: Random.id(12),
          cardBarcodeGeneratedAt: new Date(),
        },
      },
      user
    );
    if (result) updated.push(result as PersonDocument);
  }
  return toCardPeople(kind, updated);
}

/** The 1st of the coming month (Karachi), as yyyy-MM-dd. */
export function nextMeetingDate(today = todayInKarachi()) {
  const [year, month] = today.split('-').map(Number);
  const next = new Date(Date.UTC(year, month, 1));
  const mm = String(next.getUTCMonth() + 1).padStart(2, '0');
  return `${next.getUTCFullYear()}-${mm}-01`;
}

/** The meeting card barcode: the person and the meeting month (MMyyyy). */
export function meetingCardBarcodeId(personId: string, meetingDate: string) {
  const [year, month] = meetingDate.split('-');
  return `${personId}-${month}${year}`;
}

/** The month before the meeting, as MM-yyyy. */
function attendanceMonth(meetingDate: string) {
  const [year, month] = meetingDate.split('-').map(Number);
  const previous = new Date(Date.UTC(year, month - 2, 1));
  const mm = String(previous.getUTCMonth() + 1).padStart(2, '0');
  return `${mm}-${previous.getUTCFullYear()}`;
}

/**
 * The cards to print, in name order. Meeting cards get a barcode for the
 * coming meeting and the attendance % of the month before it. Karkun and
 * employee cards use the stored barcode; people without one are left out.
 * For karkuns, a duty (and shift) narrows the duty, shifts and attendance
 * shown to that duty (and shift).
 */
export async function getSecurityCards(args: {
  kind: SecurityCardKind;
  cardType: SecurityCardType;
  personIds: string[];
  dutyId?: string | null;
  dutyShiftId?: string | null;
}): Promise<{ meetingDate: string | null; cards: SecurityCard[] }> {
  const { kind, cardType, dutyId, dutyShiftId } = args;
  assertKind(kind);
  if (!(SECURITY_CARD_TYPES as readonly string[]).includes(cardType)) {
    throw securityError('BAD_USER_INPUT', 'Please select a card type.');
  }
  assertPersonIds(args.personIds);
  const people = (await findKindPeople(kind, args.personIds)).sort((left, right) =>
    (left.sharedData?.name ?? '').localeCompare(right.sharedData?.name ?? '')
  );
  const ids = people.map(person => person._id);

  const duties =
    kind === 'karkun'
      ? await karkunDuties(ids, dutyId, dutyShiftId)
      : new Map<string, { dutyNames: string[]; shiftNames: string[] }>();
  const jobs = kind === 'employee' ? await jobNames(people, true) : new Map<string, string>();

  const meetingDate = cardType === 'meeting' ? nextMeetingDate() : null;
  let percentages = new Map<string, number>();
  if (meetingDate) {
    const month = attendanceMonth(meetingDate);
    percentages =
      kind === 'karkun'
        ? await getKarkunsMonthlyAttendance({ month, karkunIds: ids, dutyId, dutyShiftId })
        : await getEmployeesMonthlyAttendance({ month, employeeIds: ids });
  }

  const cards: SecurityCard[] = [];
  for (const person of people) {
    const barcodeId = meetingDate
      ? meetingCardBarcodeId(person._id, meetingDate)
      : person[dataField(kind)]?.cardBarcodeId;
    if (!barcodeId) continue;
    const duty = duties.get(person._id);
    cards.push({
      _id: person._id,
      name: person.sharedData?.name ?? '',
      imageUrl: getPersonImageUrls(person.sharedData).imageUrl,
      bloodGroup: person.sharedData?.bloodGroup ?? null,
      roleName:
        kind === 'karkun'
          ? duty?.dutyNames.join(', ') || null
          : (jobs.get(person.employeeData?.jobId) ?? null),
      shiftNames: duty?.shiftNames ?? [],
      percentage: meetingDate ? (percentages.get(person._id) ?? 0) : null,
      barcodeId,
    });
  }
  return { meetingDate, cards };
}
