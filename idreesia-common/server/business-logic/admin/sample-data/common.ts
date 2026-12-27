import { randomBytes } from 'node:crypto';

import { GraphQLError } from 'graphql';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';

import {
  addCalendarDays,
  todayInKarachi,
} from '../../hr-common/duty-planning-dates';

/*
 * What the sample data generators share: the guard against production, the
 * date range check, ids, seeded random choices, dates, names for people and
 * the summary each run returns.
 *
 * Sample data is for the staging and development environments only. Every
 * generator calls assertSampleDataAllowed() first, and the GraphQL fields
 * are super-admin only.
 */

// ---------------------------------------------------------------------------
// Guard and errors
// ---------------------------------------------------------------------------

export const PRODUCTION_ENVIRONMENT = 'production';

/** The server's ENVIRONMENT env var, if set. */
export const serverEnvironment = (): string | null => process.env.ENVIRONMENT || null;

/** Sample data may be added anywhere but production. */
export const isSampleDataAllowed = (environment = serverEnvironment()) =>
  environment !== PRODUCTION_ENVIRONMENT;

export const sampleDataError = (
  code: 'FORBIDDEN' | 'BAD_USER_INPUT',
  message: string
) => new GraphQLError(message, { extensions: { code } });

export function assertSampleDataAllowed(environment = serverEnvironment()) {
  if (!isSampleDataAllowed(environment)) {
    throw sampleDataError(
      'FORBIDDEN',
      'Sample data cannot be added in the production environment.'
    );
  }
}

/** The longest range one transactional run may cover. */
export const MAX_RANGE_DAYS = 92;

/**
 * Checks a transactional run's range: calendar dates (YYYY-MM-DD), in order,
 * ending today or earlier, and no longer than about 3 months.
 */
export function assertRange(fromDate: string, toDate: string, today = todayInKarachi()) {
  const isDate = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
  if (!isDate(fromDate) || !isDate(toDate)) {
    throw sampleDataError('BAD_USER_INPUT', 'Give the range as two dates.');
  }
  if (fromDate > toDate) {
    throw sampleDataError('BAD_USER_INPUT', 'The range must start before it ends.');
  }
  if (toDate > today) {
    throw sampleDataError('BAD_USER_INPUT', 'The range must end today or earlier.');
  }
  if (daysBetween(fromDate, toDate) + 1 > MAX_RANGE_DAYS) {
    throw sampleDataError(
      'BAD_USER_INPUT',
      'A range can cover at most 3 months. Generate a longer history in several runs.'
    );
  }
}

// ---------------------------------------------------------------------------
// Ids and numbers
// ---------------------------------------------------------------------------

const ID_CHARS = '23456789ABCDEFGHJKLMNPQRSTWXYZabcdefghijkmnopqrstuvwxyz';

/** A document id, like Meteor's Random.id(). */
export const docId = () =>
  [...randomBytes(17)].map(b => ID_CHARS[b % ID_CHARS.length]).join('');

export const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;
export const roundQuantity = (value: number) =>
  Math.round((value + Number.EPSILON) * 1000) / 1000;

export const withoutUndefined = <T extends Record<string, unknown>>(value: T): T =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;

// ---------------------------------------------------------------------------
// Random choices
// ---------------------------------------------------------------------------

export interface SampleRandom {
  /** A number in [0, 1). */
  random: () => number;
  /** A whole number from min to max, both included. */
  between: (min: number, max: number) => number;
  pickOne: <T>(list: readonly T[]) => T;
  /** `count` different entries of the list. */
  pickSome: <T>(list: readonly T[], count: number) => T[];
  /** True with the given probability. */
  chance: (probability: number) => boolean;
}

/**
 * Seeded choices for one run. Each run gets its own generator, so runs never
 * share state. The seed defaults to the time, so repeated runs vary; tests
 * pass a fixed seed.
 */
export function createSampleRandom(seed = Date.now() % 2147483646): SampleRandom {
  // Park-Miller minimal standard generator.
  let state = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const random = () => {
    state = (state * 48271) % 2147483647;
    return (state - 1) / 2147483646;
  };
  const between = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const pickOne = <T>(list: readonly T[]): T => list[between(0, list.length - 1)];
  const pickSome = <T>(list: readonly T[], count: number): T[] => {
    const chosen = new Set<T>();
    while (chosen.size < Math.min(count, list.length)) chosen.add(pickOne(list));
    return [...chosen];
  };
  const chance = (probability: number) => random() < probability;
  return { random, between, pickOne, pickSome, chance };
}

// ---------------------------------------------------------------------------
// Dates
// ---------------------------------------------------------------------------

/** A time `days` before `now` at the given hour; never later than now. */
export function daysAgo(now: Date, days: number, hour = 10, minute = 0) {
  const date = new Date(now);
  date.setDate(date.getDate() - days);
  date.setHours(hour, minute, 0, 0);
  return date > now ? new Date(now) : date;
}

export function addDays(date: Date, days: number) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

/** Whole days from one calendar date (YYYY-MM-DD) to another. */
export function daysBetween(fromDate: string, toDate: string) {
  return Math.round(
    (Date.parse(`${toDate}T00:00:00Z`) - Date.parse(`${fromDate}T00:00:00Z`)) / 86400000
  );
}

/** Every calendar date from one to another, both included. */
export function calendarDates(fromDate: string, toDate: string) {
  const dates: string[] = [];
  for (let date = fromDate; date <= toDate; date = addCalendarDays(date, 1)) dates.push(date);
  return dates;
}

/** A calendar date at the given Karachi hour, as a Date. */
export function karachiTime(date: string, hour = 10, minute = 0) {
  const hh = String(hour).padStart(2, '0');
  const mm = String(minute).padStart(2, '0');
  return new Date(`${date}T${hh}:${mm}:00+05:00`);
}

/** The months (MM-YYYY) a range touches, oldest first. */
export function monthsInRange(fromDate: string, toDate: string) {
  const months: string[] = [];
  let [year, month] = fromDate.split('-').map(Number);
  const [endYear, endMonth] = toDate.split('-').map(Number);
  while (year < endYear || (year === endYear && month <= endMonth)) {
    months.push(`${String(month).padStart(2, '0')}-${year}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

export { addCalendarDays, todayInKarachi };

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export const MALE_FIRST_NAMES = [
  'Muhammad', 'Ahmad', 'Ali', 'Usman', 'Bilal', 'Hamza', 'Hassan', 'Hussain', 'Imran', 'Kashif',
  'Naveed', 'Shahid', 'Tariq', 'Waqas', 'Zubair', 'Asif', 'Faisal', 'Kamran', 'Nadeem', 'Rizwan',
  'Saad', 'Salman', 'Shoaib', 'Umar', 'Yasir', 'Adeel', 'Arslan', 'Danish', 'Fahad', 'Haris',
  'Junaid', 'Khurram', 'Mohsin', 'Noman', 'Qasim', 'Rashid', 'Sajid', 'Tahir', 'Waseem', 'Zahid',
] as const;

export const LAST_NAMES = [
  'Khan', 'Ahmed', 'Qureshi', 'Siddiqui', 'Malik', 'Chaudhry', 'Sheikh', 'Butt', 'Rana', 'Awan',
  'Bhatti', 'Mirza', 'Hashmi', 'Gillani', 'Bukhari', 'Raza', 'Iqbal', 'Javed', 'Rehman', 'Aslam',
] as const;

export const FATHER_FIRST_NAMES = [
  'Abdul Rasheed', 'Ghulam Rasool', 'Muhammad Akram', 'Muhammad Aslam', 'Allah Ditta', 'Bashir Ahmad',
  'Ghulam Mustafa', 'Haji Abdul Ghani', 'Muhammad Sadiq', 'Noor Muhammad', 'Abdul Majeed', 'Khadim Hussain',
  'Manzoor Ahmad', 'Muhammad Yousaf', 'Rehmat Ali', 'Sardar Muhammad', 'Abdul Hameed', 'Muhammad Ramzan',
] as const;

const PHONE_PREFIXES = ['0300', '0301', '0302', '0303', '0306', '0313', '0321', '0333', '0345', '0346'];

/** A generated person's name, father's name and phone number. */
export function samplePerson(rnd: SampleRandom) {
  const last = rnd.pickOne(LAST_NAMES);
  return {
    name: `${rnd.pickOne(MALE_FIRST_NAMES)} ${last}`,
    parentName: `${rnd.pickOne(FATHER_FIRST_NAMES)} ${last}`,
    contactNumber1: `${rnd.pickOne(PHONE_PREFIXES)}-${String(rnd.between(1000000, 9999999))}`,
  };
}

/** A 13-digit CNIC (xxxxx-xxxxxxx-x) in the Multan series, unlikely to collide. */
export function sampleCnic(rnd: SampleRandom) {
  return `36302-${String(rnd.between(1000000, 9999999))}-${rnd.between(1, 9)}`;
}

// ---------------------------------------------------------------------------
// Results
// ---------------------------------------------------------------------------

export interface SampleDataCount {
  label: string;
  count: number;
}

export interface SampleDataResult {
  summary: SampleDataCount[];
  messages: string[];
}

/** Collects what a run made, in the order it was made. */
export class SampleDataSummary {
  private counts = new Map<string, number>();

  private notes: string[] = [];

  add(label: string, count = 1) {
    if (count === 0 && this.counts.has(label)) return this;
    this.counts.set(label, (this.counts.get(label) ?? 0) + count);
    return this;
  }

  message(text: string) {
    this.notes.push(text);
    return this;
  }

  result(): SampleDataResult {
    return {
      summary: [...this.counts].map(([label, count]) => ({ label, count })),
      messages: this.notes,
    };
  }
}

/** The acting user of a run: the super-admin who started it. */
export interface SampleDataUser {
  _id: string;
}

/** What every transactional generator is given. */
export interface TransactionalRangeInput<Option extends string> {
  fromDate: string;
  toDate: string;
  include: Option[];
}

/** What every base generator is given. */
export interface BaseInput<Option extends string> {
  include: Option[];
}

// ---------------------------------------------------------------------------
// Backdating
// ---------------------------------------------------------------------------

/** Any collection with a raw driver collection (Meteor collections and Meteor.users). */
interface RawCapable {
  rawCollection(): {
    updateOne(filter: object, update: object): Promise<unknown>;
  };
}

/**
 * Business logic stamps records with the current time. Sample history made
 * for past dates moves those stamps to the record's own business time, so
 * lists, histories and "created on" columns read as if the work happened
 * then. `fields` sets further timestamps (approvedAt, submittedAt, ...) on
 * the same record. Direct writes: this is sample data only.
 */
export async function backdateRecord(
  collection: RawCapable,
  _id: string,
  at: Date,
  fields: Record<string, Date | null | undefined> = {}
) {
  const set: Record<string, Date> = { createdAt: at, updatedAt: at };
  Object.entries(fields).forEach(([key, value]) => {
    if (value) set[key] = value;
  });
  await collection.rawCollection().updateOne({ _id }, { $set: set });
}

/**
 * Moves a record's audit log entries to the given times: the create entry to
 * `createdAt`, and each later entry, in order, to the matching time of
 * `updates` (the last given time repeats for any entries beyond it).
 */
export async function backdateAuditLogs(entityId: string, createdAt: Date, updates: Date[] = []) {
  const raw = AuditLogs.rawCollection();
  const logs = (await raw
    .find({ entityId }, { projection: { _id: 1, operationType: 1 } })
    .sort({ operationTime: 1 })
    .toArray()) as unknown as Array<{ _id: string; operationType: string }>;
  let updateIndex = 0;
  for (const log of logs) {
    let at = createdAt;
    if (log.operationType !== 'create') {
      at = updates[Math.min(updateIndex, updates.length - 1)] ?? createdAt;
      updateIndex += 1;
    }
    await raw.updateOne({ _id: log._id }, { $set: { operationTime: at } });
  }
}
