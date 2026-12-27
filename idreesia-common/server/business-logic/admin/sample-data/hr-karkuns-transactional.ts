import {
  KarkunAuditFindingResult,
  KarkunDocumentStatus,
  KarkunInductionStatus,
  KarkunNcrSeverity,
  KarkunNcrSource,
  KarkunTrainingAttendance,
  KarkunTrainingResult,
  type KarkunNcrSeverityValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import {
  KarkunSopFindingStatus,
  KarkunSopRuleKind,
  KarkunSopRuleStatus,
} from 'meteor/idreesia-common/constants/hr/karkun-sop-rules';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyDayOverrides,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunAuditChecklists,
  KarkunAudits,
  KarkunCompetences,
  KarkunCompetencies,
  KarkunDocumentAcknowledgements,
  KarkunDocuments,
  KarkunInductions,
  KarkunInductionTemplates,
  KarkunNcrs,
  KarkunSopFindings,
  KarkunSopRules,
  KarkunTrainingCourses,
  KarkunTrainingSessions,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import {
  dayOfWeek,
  karachiDateTime,
  karachiMinutesOfDay,
  type DayOfWeek,
} from '../../hr-common/duty-planning-dates';
import { checkSopRules, dismissSopFinding, raiseNcrFromSopFinding } from '../../hr-karkuns-ai/sop-rules';
import {
  ensureDutyPlanIndexes,
  setDutyDayOverride,
  type DayKarkun,
  type DutyAttendanceStatus,
} from '../../hr-karkuns/duty-planning';
import {
  completeKarkunAudit,
  createKarkunAudit,
  raiseKarkunNcrFromAuditFinding,
  recordKarkunAuditFinding,
  runKarkunAuditAutoChecks,
  startKarkunAudit,
} from '../../hr-karkuns/karkun-audits';
import {
  CURRENT_KARKUN_SELECTOR,
  recordKarkunCompetence,
  verifyKarkunCompetence,
} from '../../hr-karkuns/karkun-competences';
import {
  getKarkunDocumentAudience,
  recordKarkunDocumentAcknowledgements,
} from '../../hr-karkuns/karkun-documents';
import {
  cancelKarkunInduction,
  completeKarkunInductionItem,
  startKarkunInduction,
} from '../../hr-karkuns/karkun-inductions';
import {
  addKarkunNcrAction,
  cancelKarkunNcr,
  closeKarkunNcr,
  completeKarkunNcrAction,
  createKarkunNcr,
  markKarkunNcrImplemented,
  planKarkunNcrActions,
  startKarkunNcrInvestigation,
  verifyKarkunNcr,
  type KarkunNcrAccess,
} from '../../hr-karkuns/karkun-ncrs';
import {
  cancelKarkunTrainingSession,
  completeKarkunTrainingSession,
  createKarkunTrainingSession,
} from '../../hr-karkuns/karkun-training';
import {
  addCalendarDays,
  assertRange,
  assertSampleDataAllowed,
  backdateAuditLogs,
  backdateRecord,
  calendarDates,
  createSampleRandom,
  daysBetween,
  docId,
  karachiTime,
  SampleDataSummary,
  todayInKarachi,
  type SampleDataResult,
  type SampleDataUser,
  type SampleRandom,
  type TransactionalRangeInput,
} from './common';
import { shuffled } from './hr-karkuns-base';

/*
 * Transactional sample data of HR - Karkuns over a date range: duty days
 * with attendance, training sessions, competence records, NCRs, audits,
 * inductions with document acknowledgements, and SOP findings. Uses only
 * base data that already exists; a part whose base data is missing is
 * skipped with a message.
 *
 * Direct writes:
 * - Duty days. Business logic only locks days up to today from a team's
 *   assignment start (lockDays is internal), so the range's days are written
 *   here exactly as lockDays composes them, already marked; marks normally
 *   come from kiosk check-ins (duty-check-in-attendance.ts). Days already
 *   locked only get marks for karkuns not yet marked, so a re-run over the
 *   same range adds nothing.
 * - Day changes (overrides) on past days: setDutyDayOverride only accepts
 *   future days. Future ones go through it.
 * - Backdating of createdAt, workflow stamps and audit log times.
 */

export const HR_KARKUNS_TRANSACTIONAL_OPTIONS = [
  'DUTY_ATTENDANCE',
  'TRAINING',
  'COMPETENCES',
  'NCRS',
  'AUDITS',
  'INDUCTIONS',
  'SOP_FINDINGS',
] as const;
export type HrKarkunsTransactionalOption = (typeof HR_KARKUNS_TRANSACTIONAL_OPTIONS)[number];

/** How far after the range future items (planned sessions, audits) may go. */
const FUTURE_DAYS = 30;

const NCR_ACCESS: KarkunNcrAccess = { canSeeRestricted: true };

interface Context {
  rnd: SampleRandom;
  user: SampleDataUser;
  summary: SampleDataSummary;
  fromDate: string;
  toDate: string;
  today: string;
  /** The real date: what business logic compares "future" against. */
  realToday: string;
  rangeDays: number;
}

export async function addHrKarkunsTransactionalData(
  input: TransactionalRangeInput<HrKarkunsTransactionalOption>,
  user: SampleDataUser,
  options?: { seed?: number; today?: string }
): Promise<SampleDataResult> {
  assertSampleDataAllowed();
  const today = options?.today ?? todayInKarachi();
  assertRange(input.fromDate, input.toDate, today);
  const ctx: Context = {
    rnd: createSampleRandom(options?.seed),
    user,
    summary: new SampleDataSummary(),
    fromDate: input.fromDate,
    toDate: input.toDate,
    today,
    realToday: todayInKarachi(),
    rangeDays: daysBetween(input.fromDate, input.toDate) + 1,
  };
  const include = new Set(input.include ?? []);

  if (include.has('DUTY_ATTENDANCE')) await addDutyAttendance(ctx);
  if (include.has('TRAINING')) await addTraining(ctx);
  if (include.has('COMPETENCES')) await addCompetences(ctx);
  if (include.has('NCRS')) await addNcrs(ctx);
  if (include.has('AUDITS')) await addAudits(ctx);
  if (include.has('INDUCTIONS')) await addInductions(ctx);
  if (include.has('SOP_FINDINGS')) await addSopFindings(ctx);

  return ctx.summary.result();
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** A random date of the range (or of part of it). */
const dateIn = (rnd: SampleRandom, fromDate: string, toDate: string) =>
  addCalendarDays(fromDate, rnd.between(0, Math.max(0, daysBetween(fromDate, toDate))));

/** The earlier of a date and the end of the range's last day (today at most). */
const notAfter = (ctx: Context, date: string) => (date > ctx.today ? ctx.today : date);

/** The first value whose cumulative weight passes the roll (the last one otherwise). */
function weighted<T>(roll: number, entries: Array<[number, T]>): T {
  let total = 0;
  for (const [weight, value] of entries) {
    total += weight;
    if (roll < total) return value;
  }
  return entries[entries.length - 1][1];
}

const scaled = (ctx: Context, perThirtyDays: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round((ctx.rangeDays / 30) * perThirtyDays)));

interface TeamDocument {
  _id: string;
  name: string;
  dutyId: string;
  members?: Array<{ karkunId: string; isCoordinator?: boolean; daysOfWeek?: string[] }>;
}

/** Karkuns on teams (still on record), and which duties each serves on. */
async function loadTeamKarkuns() {
  const teams = (await Teams.find({}).fetchAsync()) as unknown as TeamDocument[];
  const dutiesByKarkun = new Map<string, string[]>();
  teams.forEach(team =>
    (team.members ?? []).forEach(({ karkunId }) => {
      const list = dutiesByKarkun.get(karkunId) ?? [];
      if (!list.includes(team.dutyId)) list.push(team.dutyId);
      dutiesByKarkun.set(karkunId, list);
    })
  );
  const current = (await People.find(
    { _id: { $in: [...dutiesByKarkun.keys()] }, ...CURRENT_KARKUN_SELECTOR },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const ids = current.map(person => person._id).sort();
  return { ids, dutiesByKarkun };
}

const NO_TEAM_KARKUNS = (what: string) =>
  `${what}: no karkuns are on teams yet. Generate Karkuns and Teams base data first.`;

// ---------------------------------------------------------------------------
// Duty attendance
// ---------------------------------------------------------------------------

interface AssignmentDocument {
  dutyId: string;
  locationId: string;
  shiftId: string;
  teamId: string;
  startDate: string;
}

interface ShiftDocument {
  _id: string;
  name: string;
  startTime?: string | null;
  endTime?: string | null;
}

interface OverrideDocument {
  date: string;
  addedKarkunIds?: string[];
  absentKarkunIds?: string[];
}

interface AttendanceRecord {
  _id: string;
  date: string;
  karkuns: DayKarkun[];
}

/** As duty-planning's composeKarkuns: who is on duty on a day. */
function composeDay(
  team: TeamDocument | undefined,
  weekday: DayOfWeek,
  override: OverrideDocument | undefined,
  names: Map<string, string>,
  deleted: Set<string>
): DayKarkun[] {
  const added = [...new Set(override?.addedKarkunIds ?? [])];
  const absent = [...new Set(override?.absentKarkunIds ?? [])].filter(id => !added.includes(id));
  const byKarkun = new Map<string, DayKarkun>();
  (team?.members ?? []).forEach(member => {
    if (!member?.karkunId || byKarkun.has(member.karkunId)) return;
    const days = member.daysOfWeek ?? [];
    if (days.length && !days.includes(weekday)) return;
    if (absent.includes(member.karkunId) || deleted.has(member.karkunId)) return;
    byKarkun.set(member.karkunId, {
      karkunId: member.karkunId,
      name: names.get(member.karkunId) ?? '',
      teamId: team!._id,
      teamName: team!.name,
      addedForDay: false,
    });
  });
  added.forEach(karkunId => {
    if (deleted.has(karkunId)) return;
    const existing = byKarkun.get(karkunId);
    if (existing) {
      existing.addedForDay = true;
      return;
    }
    byKarkun.set(karkunId, { karkunId, name: names.get(karkunId) ?? '', addedForDay: true });
  });
  return [...byKarkun.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** A mark and the check-in times that would have earned it. */
function markFor(
  ctx: Context,
  date: string,
  shift: ShiftDocument,
  poor: boolean
): Pick<DayKarkun, 'attendance' | 'checkInAt' | 'checkOutAt' | 'attendanceUpdatedAt' | 'attendanceUpdatedBy'> {
  const { rnd } = ctx;
  const roll = rnd.random();
  const attendance = weighted<DutyAttendanceStatus>(
    roll,
    poor
      ? [[0.4, 'absent'], [0.25, 'late'], [0.35, 'present']]
      : [[0.04, 'absent'], [0.09, 'late'], [0.87, 'present']]
  );

  const start = karachiMinutesOfDay(shift.startTime);
  let end = karachiMinutesOfDay(shift.endTime);
  const marked = {
    attendance,
    // The daily job marks the previous day just after midnight.
    attendanceUpdatedAt: karachiTime(addCalendarDays(date, 1), 0, 30),
    attendanceUpdatedBy: ctx.user._id,
  };
  if (attendance === 'absent') return marked;
  if (start === null) {
    // Without a start time a check-in can't be late.
    return { ...marked, attendance: 'present', checkInAt: karachiTime(date, 9, rnd.between(0, 59)) };
  }
  const offset = attendance === 'present' ? rnd.between(-20, 12) : rnd.between(18, 75);
  const checkInAt = karachiDateTime(date, start + offset);
  if (end === null) end = start + 8 * 60;
  if (end <= start) end += 24 * 60;
  const checkOutAt = karachiDateTime(date, end + rnd.between(-10, 25));
  return { ...marked, checkInAt, checkOutAt };
}

async function addDutyAttendance(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const lastDate = notAfter(ctx, ctx.toDate);
  const assignments = (await DutyTeamAssignments.find({
    startDate: { $lte: lastDate },
  }).fetchAsync()) as unknown as AssignmentDocument[];
  if (!assignments.length) {
    summary.message(
      'Duty attendance: no teams were on duty shifts in this range. Generate Teams base data first.'
    );
    return;
  }
  await ensureDutyPlanIndexes();

  const teams = (await Teams.find({
    _id: { $in: assignments.map(row => row.teamId) },
  }).fetchAsync()) as unknown as TeamDocument[];
  const teamById = new Map(teams.map(team => [team._id, team]));
  const shifts = (await DutyShifts.find({
    _id: { $in: assignments.map(row => row.shiftId) },
  }).fetchAsync()) as unknown as ShiftDocument[];
  const shiftById = new Map(shifts.map(shift => [shift._id, shift]));
  const memberIds = [...new Set(teams.flatMap(team => (team.members ?? []).map(m => m.karkunId)))].sort();
  const people = (await People.find(
    { _id: { $in: memberIds } },
    { fields: { 'sharedData.name': 1, deletedAt: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; deletedAt?: Date; sharedData?: { name?: string } }>;
  const names = new Map(people.map(person => [person._id, person.sharedData?.name ?? '']));
  const deleted = new Set(people.filter(person => person.deletedAt).map(person => person._id));
  const active = memberIds.filter(id => !deleted.has(id));
  // One karkun with a poor record, to show up in the reports.
  const poorKarkunId = active.length ? rnd.pickOne(active) : null;

  const counts = { lockedDays: 0, marks: 0, overrides: 0 };
  const newRecords: Array<Record<string, unknown>> = [];

  for (const assignment of assignments) {
    const shift = shiftById.get(assignment.shiftId);
    const team = teamById.get(assignment.teamId);
    if (!shift) continue;
    const key = {
      dutyId: assignment.dutyId,
      locationId: assignment.locationId,
      shiftId: assignment.shiftId,
    };
    const firstDate = assignment.startDate > ctx.fromDate ? assignment.startDate : ctx.fromDate;
    if (firstDate > lastDate) continue;
    const range = { $gte: firstDate, $lte: lastDate };
    const existing = (await DutyDayAttendances.find({ ...key, date: range }).fetchAsync()) as unknown as AttendanceRecord[];
    const existingByDate = new Map(existing.map(record => [record.date, record]));
    const overrideRows = (await DutyDayOverrides.find({ ...key, date: range }).fetchAsync()) as unknown as OverrideDocument[];
    const overrideByDate = new Map(overrideRows.map(row => [row.date, row]));

    for (const date of calendarDates(firstDate, lastDate)) {
      const record = existingByDate.get(date);
      if (record) {
        // Locked already (e.g. by a team change): mark whoever is unmarked.
        let changed = false;
        const karkuns = record.karkuns.map(karkun => {
          if (karkun.attendance) return karkun;
          changed = true;
          counts.marks += 1;
          return { ...karkun, ...markFor(ctx, date, shift, karkun.karkunId === poorKarkunId) };
        });
        if (changed) {
          await DutyDayAttendances.rawCollection().updateOne(
            { _id: record._id },
            { $set: { karkuns, updatedAt: karachiTime(addCalendarDays(date, 1), 0, 30), updatedBy: user._id } }
          );
        }
        continue;
      }

      // Now and then the plan for a day was changed beforehand.
      let override = overrideByDate.get(date);
      if (!override && team?.members?.length && rnd.chance(0.05)) {
        const others = active.filter(id => !(team.members ?? []).some(m => m.karkunId === id));
        const addOne = others.length > 0 && rnd.chance(0.5);
        override = {
          date,
          addedKarkunIds: addOne ? [rnd.pickOne(others)] : [],
          absentKarkunIds: addOne ? [] : [rnd.pickOne(team.members).karkunId],
        };
        const plannedAt = karachiTime(addCalendarDays(date, -rnd.between(1, 4)), 18);
        await DutyDayOverrides.insertAsync({
          ...key,
          ...override,
          createdAt: plannedAt,
          createdBy: user._id,
          updatedAt: plannedAt,
          updatedBy: user._id,
        });
        counts.overrides += 1;
      }

      const karkuns = composeDay(team, dayOfWeek(date), override, names, deleted).map(karkun => ({
        ...karkun,
        ...markFor(ctx, date, shift, karkun.karkunId === poorKarkunId),
      }));
      counts.marks += karkuns.length;
      const lockedAt = karachiTime(date, 0, 5);
      newRecords.push({
        _id: docId(),
        ...key,
        shiftName: shift.name,
        date,
        karkuns,
        createdAt: lockedAt,
        updatedAt: karachiTime(addCalendarDays(date, 1), 0, 30),
        updatedBy: user._id,
      });
      counts.lockedDays += 1;
    }
  }
  if (newRecords.length) {
    await DutyDayAttendances.rawCollection().insertMany(newRecords, { ordered: false });
  }

  // A few changes planned for days still ahead (through the module's own
  // function, which only takes future days).
  const futureFrom = [addCalendarDays(ctx.realToday, 1), addCalendarDays(ctx.toDate, 1)].sort()[1];
  const futureTo = addCalendarDays(ctx.toDate, Math.min(FUTURE_DAYS, 14));
  if (futureFrom <= futureTo) {
    for (const assignment of rnd.pickSome(assignments, 2)) {
      const team = teamById.get(assignment.teamId);
      if (!team?.members?.length) continue;
      const date = dateIn(rnd, futureFrom, futureTo);
      const key = { dutyId: assignment.dutyId, locationId: assignment.locationId, shiftId: assignment.shiftId };
      if (await DutyDayOverrides.findOneAsync({ ...key, date })) continue;
      const member = rnd.pickOne(team.members).karkunId;
      if (deleted.has(member)) continue;
      await setDutyDayOverride({ ...key, date, absentKarkunIds: [member], addedKarkunIds: [], user });
      counts.overrides += 1;
    }
  }

  summary
    .add('Duty days locked', counts.lockedDays)
    .add('Attendance marks', counts.marks)
    .add('Day changes', counts.overrides);
}

// ---------------------------------------------------------------------------
// Training
// ---------------------------------------------------------------------------

const passOrFail = (pass: boolean) => (pass ? KarkunTrainingResult.PASS : KarkunTrainingResult.FAIL);

const VENUES = ['Main Hall', 'Training Room', 'Langar Hall', 'Security Office'];
const TRAINERS = ['Dr. Kamran Siddiqui', 'Rescue 1122 team', 'Haji Naveed Ahmad', 'Fire brigade team'];

async function addTraining(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const courses = (await KarkunTrainingCourses.find(
    { isActive: true },
    { sort: { title: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; title: string; competencies?: Array<{ competencyId: string }> }>;
  if (!courses.length) {
    summary.message('Training: there are no active training courses. Generate Quality setup base data first.');
    return;
  }
  const { ids: pool } = await loadTeamKarkuns();
  if (!pool.length) {
    summary.message(NO_TEAM_KARKUNS('Training'));
    return;
  }

  const attendees = () => rnd.pickSome(pool, Math.min(pool.length, rnd.between(5, 10)));
  const trainer = () => (rnd.chance(0.5) ? { trainerName: rnd.pickOne(TRAINERS) } : { trainerPersonId: rnd.pickOne(pool) });

  let completed = 0;
  let cancelled = 0;
  let planned = 0;
  let granted = 0;

  const completedCount = scaled(ctx, 3, 2, 9);
  for (let index = 0; index < completedCount; index += 1) {
    const course = rnd.pickOne(courses);
    const date = dateIn(rnd, ctx.fromDate, notAfter(ctx, ctx.toDate));
    const createdAt = karachiTime(addCalendarDays(date, -rnd.between(7, 21)), 11);
    const session = (await createKarkunTrainingSession(
      {
        courseId: course._id,
        scheduledOn: karachiTime(date, 9),
        endsOn: karachiTime(date, 17),
        venue: rnd.pickOne(VENUES),
        ...trainer(),
        attendeePersonIds: attendees(),
      },
      user
    ))!;
    const results = session.attendees.map(({ personId }) => {
      const present = rnd.chance(0.88);
      const pass = present && rnd.chance(0.85);
      return {
        personId,
        attendance: present ? KarkunTrainingAttendance.PRESENT : KarkunTrainingAttendance.ABSENT,
        result: present ? passOrFail(pass) : null,
        score: present ? rnd.between(pass ? 60 : 30, pass ? 100 : 59) : null,
      };
    });
    await completeKarkunTrainingSession(session._id, session.version, results, user);
    const completedAt = karachiTime(notAfter(ctx, addCalendarDays(date, 1)), 12);
    await backdateRecord(KarkunTrainingSessions, session._id, createdAt, { completedAt });
    await backdateAuditLogs(session._id, createdAt, [completedAt]);
    // The competences it granted were recorded when it was completed.
    const records = (await KarkunCompetences.find(
      { trainingSessionId: session._id },
      { fields: { _id: 1 } }
    ).fetchAsync()) as Array<{ _id: string }>;
    for (const record of records) {
      await backdateRecord(KarkunCompetences, record._id, completedAt);
      await backdateAuditLogs(record._id, completedAt);
    }
    granted += records.length;
    completed += 1;
  }

  // One cancelled.
  {
    const course = rnd.pickOne(courses);
    const date = dateIn(rnd, ctx.fromDate, notAfter(ctx, ctx.toDate));
    const createdAt = karachiTime(addCalendarDays(date, -14), 11);
    const session = (await createKarkunTrainingSession(
      {
        courseId: course._id,
        scheduledOn: karachiTime(date, 10),
        venue: rnd.pickOne(VENUES),
        ...trainer(),
        attendeePersonIds: attendees(),
      },
      user
    ))!;
    await cancelKarkunTrainingSession(session._id, 'The trainer was not available.', user);
    const cancelledAt = karachiTime(addCalendarDays(date, -2), 15);
    await backdateRecord(KarkunTrainingSessions, session._id, createdAt, { cancelledAt });
    await backdateAuditLogs(session._id, createdAt, [cancelledAt]);
    cancelled += 1;
  }

  // A couple planned just after the range.
  for (let index = 0; index < 2; index += 1) {
    const course = rnd.pickOne(courses);
    const date = addCalendarDays(ctx.toDate, rnd.between(3, FUTURE_DAYS));
    const session = (await createKarkunTrainingSession(
      {
        courseId: course._id,
        scheduledOn: karachiTime(date, 10),
        endsOn: karachiTime(date, 13),
        venue: rnd.pickOne(VENUES),
        ...trainer(),
        attendeePersonIds: attendees(),
      },
      user
    ))!;
    const createdAt = karachiTime(notAfter(ctx, ctx.toDate), 11);
    await backdateRecord(KarkunTrainingSessions, session._id, createdAt);
    await backdateAuditLogs(session._id, createdAt);
    planned += 1;
  }

  summary
    .add('Training sessions completed', completed)
    .add('Training sessions cancelled', cancelled)
    .add('Training sessions planned', planned)
    .add('Competences from training', granted);
}

// ---------------------------------------------------------------------------
// Competences
// ---------------------------------------------------------------------------

async function addCompetences(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const competencies = (await KarkunCompetencies.find({ isActive: true }).fetchAsync()) as unknown as Array<{
    _id: string;
    validityMonths?: number | null;
  }>;
  if (!competencies.length) {
    summary.message('Competences: there are no active competencies. Generate Quality setup base data first.');
    return;
  }
  const { ids: pool, dutiesByKarkun } = await loadTeamKarkuns();
  if (!pool.length) {
    summary.message(NO_TEAM_KARKUNS('Competences'));
    return;
  }
  const activeIds = new Set(competencies.map(c => c._id));
  const duties = (await Duties.find(
    { 'requirements.0': { $exists: true } },
    { fields: { requirements: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; requirements: Array<{ competencyId: string; requiredLevel: number }> }>;
  const requirementsByDuty = new Map(duties.map(duty => [duty._id, duty.requirements]));

  const lastDate = notAfter(ctx, ctx.toDate);
  const count = scaled(ctx, 20, 8, 60);
  let recorded = 0;
  let verified = 0;
  for (let index = 0; index < count; index += 1) {
    const personId = rnd.pickOne(pool);
    const required = (dutiesByKarkun.get(personId) ?? [])
      .flatMap(dutyId => requirementsByDuty.get(dutyId) ?? [])
      .filter(requirement => activeIds.has(requirement.competencyId));
    const requirement = required.length && rnd.chance(0.8) ? rnd.pickOne(required) : null;
    const competencyId = requirement?.competencyId ?? rnd.pickOne(competencies)._id;
    const base = requirement?.requiredLevel ?? 2;
    const level = Math.max(1, Math.min(4, base + rnd.pickOne([-1, 0, 0, 0, 1, 1])));

    // Some expired, some expiring soon; the rest expire as their competency says.
    const roll = rnd.random();
    let achieved = dateIn(rnd, ctx.fromDate, lastDate);
    let expiresOn: Date | undefined;
    if (roll < 0.1 && daysBetween(ctx.fromDate, lastDate) >= 2) {
      achieved = dateIn(rnd, ctx.fromDate, addCalendarDays(lastDate, -2));
      expiresOn = karachiTime(dateIn(rnd, addCalendarDays(achieved, 1), addCalendarDays(lastDate, -1)), 0);
    } else if (roll < 0.25) {
      expiresOn = karachiTime(addCalendarDays(ctx.today, rnd.between(5, 25)), 0);
    }
    const record = (await recordKarkunCompetence(
      {
        personId,
        competencyId,
        level,
        achievedOn: karachiTime(achieved, 0),
        ...(expiresOn ? { expiresOn } : {}),
        remarks: rnd.pickOne(['Assessed on duty by the coordinator.', 'Certificate seen.', 'Observed over two shifts.', null]),
      },
      user
    ))!;
    const createdAt = karachiTime(achieved, 15);
    const times: Date[] = [];
    let verifiedAt: Date | undefined;
    if (rnd.chance(0.5)) {
      await verifyKarkunCompetence(record._id, user);
      verifiedAt = karachiTime(notAfter(ctx, addCalendarDays(achieved, rnd.between(1, 5))), 12);
      times.push(verifiedAt);
      verified += 1;
    }
    await backdateRecord(KarkunCompetences, record._id, createdAt, { verifiedAt });
    await backdateAuditLogs(record._id, createdAt, times);
    recorded += 1;
  }
  summary.add('Competence records', recorded).add('Competences verified', verified);
}

// ---------------------------------------------------------------------------
// NCRs
// ---------------------------------------------------------------------------

const NCR_TOPICS: Record<string, Array<[string, string, string]>> = {
  Langar: [
    ['Food served cold', 'Food at the second serving counter was served cold during the evening round.', 'The warmer was switched off at the change of shift.'],
    ['Kitchen not cleaned after the shift', 'The kitchen was handed over with unwashed utensils.', 'No one was named to clean up before the handover.'],
  ],
  Security: [
    ['Gate left unattended', 'The back gate had no karkun for about 15 minutes at the shift change.', 'The outgoing team left before the next team arrived.'],
    ['Bags not screened', 'Visitors entered without bag screening during the rush.', 'Only one detector was working.'],
  ],
  Parking: [
    ['Emergency lane blocked', 'Cars were parked in the emergency lane near the main gate.', 'The lane was not marked with cones.'],
  ],
  Cleaning: [
    ['Washrooms not cleaned on time', 'The washroom sheet showed no round for four hours.', 'The cleaning team was short of karkuns.'],
  ],
  'Shoe Keeping': [
    ['Shoe tokens mixed up', 'Several visitors were given the wrong shoes back.', 'Tokens were not checked on return.'],
  ],
  'Water Service': [
    ['Water cooler empty', 'The cooler at the water point was empty for an hour.', 'No refill schedule was followed.'],
  ],
};

const GENERIC_TOPICS: Array<[string, string, string]> = [
  ['Karkun absent without notice', 'A karkun did not come for duty and did not tell the coordinator.', 'The duty plan was not shared with the karkun.'],
  ['Duty card not worn', 'Karkuns on duty were not wearing their duty cards.', 'Cards were left at home.'],
];

const ACTIONS = [
  'Brief the team on the SOP at the next shift.',
  'Put up a checklist at the duty point.',
  'Name a karkun responsible at every shift change.',
  'Coordinator to check this every day for two weeks.',
  'Arrange refresher training for the team.',
];

const NCR_FLOW = ['open', 'investigating', 'action-planned', 'implemented', 'verified', 'closed', 'cancelled'] as const;
type NcrTarget = (typeof NCR_FLOW)[number];
const FLOW_DEPTH: Record<NcrTarget, number> = {
  open: 0,
  investigating: 1,
  'action-planned': 2,
  implemented: 3,
  verified: 4,
  closed: 5,
  cancelled: 0,
};

async function addNcrs(ctx: Context) {
  const { rnd, summary } = ctx;
  const duties = (await Duties.find(
    { isMehfilDuty: { $ne: true } },
    { fields: { name: 1 }, sort: { name: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; name: string }>;
  if (!duties.length) {
    summary.message('NCRs: there are no duties. Generate Duties & shifts base data first.');
    return;
  }
  const { ids: pool, dutiesByKarkun } = await loadTeamKarkuns();
  if (!pool.length) {
    summary.message(NO_TEAM_KARKUNS('NCRs'));
    return;
  }

  // Every status once, then more at random; the further along, the older.
  const extra = scaled(ctx, 4, 0, 12);
  const targets: NcrTarget[] = [...NCR_FLOW, ...Array.from({ length: extra }, () => rnd.pickOne(NCR_FLOW))];
  targets.sort((a, b) => FLOW_DEPTH[b] - FLOW_DEPTH[a]);
  const lastDate = notAfter(ctx, ctx.toDate);
  const dates = targets
    .map(() => dateIn(rnd, ctx.fromDate, lastDate))
    .sort();

  let ncrs = 0;
  let actions = 0;
  for (const [index, target] of targets.entries()) {
    const duty = rnd.pickOne(duties);
    actions += await makeNcr(ctx, target, dates[index], duty, pool, dutiesByKarkun, index === 1);
    ncrs += 1;
  }
  summary.add('NCRs', ncrs).add('NCR actions', actions);
}

/** Makes one NCR and moves it to the target status. Returns how many actions it got. */
async function makeNcr(
  ctx: Context,
  target: NcrTarget,
  raised: string,
  duty: { _id: string; name: string },
  pool: string[],
  dutiesByKarkun: Map<string, string[]>,
  restricted: boolean
) {
  const { rnd, user } = ctx;
  const [title, description, rootCause] = rnd.pickOne([...(NCR_TOPICS[duty.name] ?? []), ...GENERIC_TOPICS]);
  const location = (await DutyLocations.findOneAsync({ dutyId: duty._id }, { fields: { _id: 1 } })) as
    | { _id: string }
    | undefined;
  const onDuty = pool.filter(id => (dutiesByKarkun.get(id) ?? []).includes(duty._id));
  const people = onDuty.length ? onDuty : pool;
  const depth = FLOW_DEPTH[target];
  const severity: KarkunNcrSeverityValue = rnd.pickOne([
    KarkunNcrSeverity.MINOR,
    KarkunNcrSeverity.MINOR,
    KarkunNcrSeverity.MAJOR,
    ...(rnd.chance(0.2) ? [KarkunNcrSeverity.CRITICAL] : []),
  ]);

  const createdAt = karachiTime(raised, 11);
  const times: Date[] = [];
  let step = 0;
  /** The time of the next workflow step: a day or two later, never after today. */
  const nextTime = () => {
    step += rnd.between(1, 2);
    return karachiTime(notAfter(ctx, addCalendarDays(raised, step)), 12);
  };

  const ncr = (await createKarkunNcr(
    {
      title: restricted ? 'Conduct concern on duty' : title,
      raisedOn: karachiTime(raised, 0),
      dutyId: duty._id,
      locationId: location?._id ?? null,
      personId: restricted || rnd.chance(0.4) ? rnd.pickOne(people) : null,
      source: rnd.pickOne([KarkunNcrSource.INCIDENT, KarkunNcrSource.COMPLAINT, KarkunNcrSource.GRIEVANCE, KarkunNcrSource.OTHER]),
      severity,
      description: restricted ? 'A visitor complained about how a karkun spoke to them.' : description,
      rootCause: depth >= 2 || (target === 'investigating' && rnd.chance(0.5)) ? rootCause : null,
      isRestricted: restricted,
    },
    NCR_ACCESS,
    user
  ))!;
  const id = ncr._id;
  let actionCount = 0;
  const fields: Record<string, Date> = {};

  if (target === 'cancelled') {
    await cancelKarkunNcr(id, 'Raised twice by mistake.', NCR_ACCESS, user);
    fields.cancelledAt = nextTime();
    times.push(fields.cancelledAt);
  } else {
    if (depth >= 1) {
      await startKarkunNcrInvestigation(id, NCR_ACCESS, user);
      times.push(nextTime());
    }
    if (depth >= 2 || (target === 'open' && rnd.chance(0.5))) {
      const count = rnd.between(1, 2);
      for (let index = 0; index < count; index += 1) {
        await addKarkunNcrAction(
          id,
          {
            description: ACTIONS[(index + rnd.between(0, ACTIONS.length - 1)) % ACTIONS.length],
            ownerPersonId: rnd.pickOne(people),
            dueDate: karachiTime(addCalendarDays(raised, rnd.between(7, 21)), 0),
          },
          NCR_ACCESS,
          user
        );
        times.push(nextTime());
        actionCount += 1;
      }
    }
    if (depth >= 2) {
      await planKarkunNcrActions(id, NCR_ACCESS, user);
      times.push(nextTime());
      const current = (await KarkunNcrs.findOneAsync(id)) as unknown as { actions: Array<{ _id: string }> };
      // At action-planned one action may already be done; later, all are.
      const toComplete = depth >= 3 ? current.actions : current.actions.slice(0, rnd.chance(0.5) ? 1 : 0);
      for (const action of toComplete) {
        const doneAt = nextTime();
        await completeKarkunNcrAction(id, action._id, karachiTime(doneAt.toISOString().slice(0, 10), 0), 'Done.', NCR_ACCESS, user);
        times.push(doneAt);
      }
    }
    if (depth >= 3) {
      await markKarkunNcrImplemented(id, NCR_ACCESS, user);
      times.push(nextTime());
    }
    if (depth >= 4) {
      const verifiedAt = nextTime();
      await verifyKarkunNcr(id, true, verifiedAt, 'No repeat seen over the following week.', NCR_ACCESS, user);
      times.push(verifiedAt);
    }
    if (depth >= 5) {
      await closeKarkunNcr(id, NCR_ACCESS, user);
      fields.closedAt = nextTime();
      times.push(fields.closedAt);
    }
  }
  await backdateRecord(KarkunNcrs, id, createdAt, fields);
  await backdateAuditLogs(id, createdAt, times);
  return actionCount;
}

// ---------------------------------------------------------------------------
// Audits
// ---------------------------------------------------------------------------

async function addAudits(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const checklists = (await KarkunAuditChecklists.find(
    { isActive: true },
    { sort: { name: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; name: string }>;
  if (!checklists.length) {
    summary.message('Audits: there are no active audit checklists. Generate Quality setup base data first.');
    return;
  }
  const duties = (await Duties.find(
    { isMehfilDuty: { $ne: true } },
    { fields: { name: 1 }, sort: { name: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; name: string }>;
  if (!duties.length) {
    summary.message('Audits: there are no duties. Generate Duties & shifts base data first.');
    return;
  }
  const { ids: pool } = await loadTeamKarkuns();
  const lastDate = notAfter(ctx, ctx.toDate);

  const plan = async (auditDate: string, createdAt: Date) => {
    const checklist = rnd.pickOne(checklists);
    const scope = rnd.pickSome(duties, checklist.name.includes('Langar') ? 1 : rnd.between(1, 2));
    const record = (await createKarkunAudit(
      checklist._id,
      {
        title: `${scope.map(duty => duty.name).join(' & ')} readiness audit`,
        auditDate: karachiTime(auditDate, 0),
        auditorPersonId: pool.length ? rnd.pickOne(pool) : null,
        dutyIds: scope.map(duty => duty._id),
      },
      user
    ))!;
    await backdateRecord(KarkunAudits, record._id, createdAt);
    return record._id;
  };

  /** Records a result for each finding still without one (the first `limit`). */
  const recordFindings = async (auditId: string, limit: number, needNonconform: boolean) => {
    const record = (await KarkunAudits.findOneAsync(auditId)) as unknown as {
      findings: Array<{ _id: string; result?: string; autoCheck?: string }>;
    };
    let count = 0;
    let nonconformId: string | null = null;
    const open = record.findings.filter(finding => !finding.result).slice(0, limit);
    for (const [index, finding] of open.entries()) {
      const roll = rnd.random();
      let result = weighted<string>(roll, [
        [0.72, KarkunAuditFindingResult.CONFORM],
        [0.15, KarkunAuditFindingResult.OBSERVATION],
        [0.08, KarkunAuditFindingResult.NONCONFORM],
        [0.05, KarkunAuditFindingResult.NOT_APPLICABLE],
      ]);
      if (needNonconform && !nonconformId && index === open.length - 1) result = KarkunAuditFindingResult.NONCONFORM;
      if (result === KarkunAuditFindingResult.NONCONFORM && !nonconformId) nonconformId = finding._id;
      await recordKarkunAuditFinding(
        auditId,
        finding._id,
        result,
        result === KarkunAuditFindingResult.CONFORM ? null : 'Seen during the walk-round; discussed with the coordinator.',
        user
      );
      count += 1;
    }
    return { count, nonconformId };
  };

  let audits = 0;
  let findings = 0;
  let raised = 0;

  // Completed, with findings; the first raises an NCR.
  const completedCount = scaled(ctx, 2, 1, 6);
  for (let index = 0; index < completedCount; index += 1) {
    const auditDate = dateIn(rnd, ctx.fromDate, lastDate);
    const createdAt = karachiTime(addCalendarDays(auditDate, -7), 11);
    const auditId = await plan(auditDate, createdAt);
    await startKarkunAudit(auditId, user);
    await runKarkunAuditAutoChecks(auditId, user);
    const result = await recordFindings(auditId, 1000, index === 0);
    findings += result.count;
    const times = [karachiTime(auditDate, 10), karachiTime(auditDate, 11)];
    if (index === 0 && result.nonconformId) {
      const ncr = (await raiseKarkunNcrFromAuditFinding(
        auditId,
        result.nonconformId,
        { severity: KarkunNcrSeverity.MINOR },
        NCR_ACCESS,
        user
      ))!;
      await backdateRecord(KarkunNcrs, ncr._id, karachiTime(auditDate, 15), {
        raisedOn: karachiTime(auditDate, 0),
      });
      await backdateAuditLogs(ncr._id, karachiTime(auditDate, 15));
      raised += 1;
    }
    await completeKarkunAudit(auditId, user);
    const completedAt = karachiTime(notAfter(ctx, addCalendarDays(auditDate, rnd.between(0, 2))), 16);
    times.push(...Array.from({ length: result.count + 1 }, () => karachiTime(auditDate, 13)), completedAt);
    await backdateRecord(KarkunAudits, auditId, createdAt, {
      startedAt: karachiTime(auditDate, 10),
      completedAt,
    });
    await backdateAuditLogs(auditId, createdAt, times);
    audits += 1;
  }

  // One in progress, part way through.
  {
    const auditDate = dateIn(rnd, addCalendarDays(lastDate, -Math.min(5, daysBetween(ctx.fromDate, lastDate))), lastDate);
    const createdAt = karachiTime(addCalendarDays(auditDate, -5), 11);
    const auditId = await plan(auditDate, createdAt);
    await startKarkunAudit(auditId, user);
    const result = await recordFindings(auditId, 3, false);
    findings += result.count;
    await backdateRecord(KarkunAudits, auditId, createdAt, { startedAt: karachiTime(auditDate, 10) });
    await backdateAuditLogs(auditId, createdAt, [karachiTime(auditDate, 10), karachiTime(auditDate, 11)]);
    audits += 1;
  }

  // One or two planned after the range.
  const plannedCount = rnd.between(1, 2);
  for (let index = 0; index < plannedCount; index += 1) {
    const auditDate = addCalendarDays(ctx.toDate, rnd.between(5, FUTURE_DAYS));
    const auditId = await plan(auditDate, karachiTime(lastDate, 11));
    await backdateAuditLogs(auditId, karachiTime(lastDate, 11));
    audits += 1;
  }

  summary.add('Audits', audits).add('Audit findings recorded', findings).add('NCRs from audits', raised);
}

// ---------------------------------------------------------------------------
// Inductions and acknowledgements
// ---------------------------------------------------------------------------

async function addInductions(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const { ids: pool } = await loadTeamKarkuns();
  if (!pool.length) {
    summary.message(NO_TEAM_KARKUNS('Inductions'));
    return;
  }
  const lastDate = notAfter(ctx, ctx.toDate);

  const hasTemplates = !!(await KarkunInductionTemplates.findOneAsync({ isActive: true }));
  if (!hasTemplates) {
    summary.message('Inductions: there are no active induction templates. Generate Quality setup base data first.');
  } else {
    // Karkuns who never had an induction (or only cancelled ones).
    const had = new Set(
      (
        (await KarkunInductions.find(
          { status: { $ne: KarkunInductionStatus.CANCELLED } },
          { fields: { personId: 1 } }
        ).fetchAsync()) as unknown as Array<{ personId: string }>
      ).map(row => row.personId)
    );
    const candidates = shuffled(rnd, pool.filter(id => !had.has(id)));
    const count = Math.min(candidates.length, scaled(ctx, 8, 4, 20));
    if (!candidates.length) summary.message('Inductions: every karkun on a team already has an induction.');

    let started = 0;
    let completedInductions = 0;
    let items = 0;
    let cancelled = 0;
    for (let index = 0; index < count; index += 1) {
      const personId = candidates[index];
      const startDate = dateIn(rnd, ctx.fromDate, lastDate);
      let induction;
      try {
        induction = await startKarkunInduction(personId, null, karachiTime(startDate, 0), user);
      } catch {
        // No template fits this karkun's duties and there is no default.
        continue;
      }
      if (!induction) continue;
      started += 1;
      const createdAt = karachiTime(startDate, 10);
      const times: Date[] = [];
      const fields: Record<string, Date> = {};

      const plan = index === 0 ? 'cancel' : rnd.pickOne(['full', 'full', 'part', 'part', 'none']);
      if (plan === 'cancel') {
        await cancelKarkunInduction(induction._id, user);
        fields.cancelledAt = karachiTime(notAfter(ctx, addCalendarDays(startDate, 2)), 12);
        times.push(fields.cancelledAt);
        cancelled += 1;
      } else if (plan !== 'none') {
        const todo = plan === 'full' ? induction.items : induction.items.slice(0, Math.max(1, Math.floor(induction.items.length / 2)));
        let version = induction.version;
        let day = 0;
        for (const item of todo) {
          day += rnd.between(0, 3);
          const doneOn = notAfter(ctx, addCalendarDays(startDate, day));
          const updated = (await completeKarkunInductionItem(
            induction._id,
            version,
            item._id,
            karachiTime(doneOn, 0),
            null,
            user
          ))!;
          version = updated.version;
          times.push(karachiTime(doneOn, 12));
          items += 1;
          if (updated.status === KarkunInductionStatus.COMPLETED) {
            fields.completedAt = karachiTime(doneOn, 12);
            completedInductions += 1;
          }
        }
      }
      await backdateRecord(KarkunInductions, induction._id, createdAt, fields);
      await backdateAuditLogs(induction._id, createdAt, times);
    }
    summary
      .add('Inductions started', started)
      .add('Inductions completed', completedInductions)
      .add('Induction items completed', items)
      .add('Inductions cancelled', cancelled);
  }

  // Acknowledgements of the documents in force, by those they apply to.
  const documents = (await KarkunDocuments.find(
    { status: KarkunDocumentStatus.ACTIVE, currentRevisionId: { $exists: true } },
    { fields: { effectiveDate: 1, currentRevisionId: 1 }, sort: { documentNo: 1 } }
  ).fetchAsync()) as unknown as Array<{ _id: string; effectiveDate?: Date; currentRevisionId: string }>;
  if (!documents.length) {
    summary.message('Acknowledgements: there are no approved karkun documents. Generate Documents base data first.');
    return;
  }
  let acknowledgements = 0;
  for (const document of documents) {
    const audience = await getKarkunDocumentAudience(document._id);
    if (!audience.length) continue;
    const done = new Set(
      (
        (await KarkunDocumentAcknowledgements.find(
          { revisionId: document.currentRevisionId },
          { fields: { personId: 1 } }
        ).fetchAsync()) as unknown as Array<{ personId: string }>
      ).map(row => row.personId)
    );
    const pending = audience.filter(id => !done.has(id));
    if (!pending.length) continue;
    // From the day it took effect (or the range start, if later).
    const effective = document.effectiveDate ? document.effectiveDate.toISOString().slice(0, 10) : ctx.fromDate;
    const firstDate = addCalendarDays(effective > ctx.fromDate ? effective : ctx.fromDate, 1);
    if (firstDate > lastDate) continue;
    const chosen = shuffled(rnd, pending).slice(0, Math.ceil(pending.length * (0.25 + rnd.random() * 0.35)));
    // In a few batches, each on its own day.
    const batches = Math.min(3, chosen.length);
    for (let batch = 0; batch < batches; batch += 1) {
      const people = chosen.filter((_, index) => index % batches === batch);
      const date = dateIn(rnd, firstDate, lastDate);
      acknowledgements += await recordKarkunDocumentAcknowledgements(
        document._id,
        people,
        karachiTime(date, 12),
        user
      );
      await KarkunDocumentAcknowledgements.rawCollection().updateMany(
        { documentId: document._id, personId: { $in: people }, revisionId: document.currentRevisionId },
        { $set: { createdAt: karachiTime(date, 13), updatedAt: karachiTime(date, 13) } }
      );
    }
  }
  summary.add('Document acknowledgements', acknowledgements);
}

// ---------------------------------------------------------------------------
// SOP findings
// ---------------------------------------------------------------------------

async function addSopFindings(ctx: Context) {
  const { rnd, user, summary } = ctx;
  const rules = (await KarkunSopRules.find({ status: KarkunSopRuleStatus.APPROVED }).fetchAsync()) as unknown as Array<{
    _id: string;
    kind: string;
  }>;
  const checks = rules.filter(rule => rule.kind === KarkunSopRuleKind.CHECK);
  if (!checks.length) {
    summary.message('SOP findings: there are no approved SOP rules with standard checks. Generate SOP rules base data first.');
    return;
  }
  if (checks.length < rules.length) {
    summary.message('SOP findings: data query rules were not checked; they need the AI query connection.');
  }
  const before = await KarkunSopFindings.find({}).countAsync();
  const runStartedAt = new Date();
  for (const rule of checks) {
    // Standard checks run with no AI, as the nightly job does.
    await checkSopRules(user, rule._id);
  }
  const after = await KarkunSopFindings.find({}).countAsync();

  // Findings show what the checks find in the data as it is now; date the
  // new ones within the range.
  const fresh = (await KarkunSopFindings.find(
    { firstFoundAt: { $gte: runStartedAt } },
    { fields: { _id: 1 }, sort: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const foundAt = karachiTime(notAfter(ctx, ctx.toDate), 2);
  if (fresh.length) {
    await KarkunSopFindings.rawCollection().updateMany(
      { _id: { $in: fresh.map(row => row._id) } },
      { $set: { firstFoundAt: foundAt, lastFoundAt: foundAt, createdAt: foundAt, updatedAt: foundAt } }
    );
  }

  // One dismissed and one raised as an NCR, when there are enough open ones.
  const open = (await KarkunSopFindings.find(
    { status: KarkunSopFindingStatus.OPEN, ncrId: { $exists: false } },
    { fields: { _id: 1 }, sort: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  let dismissed = 0;
  let raised = 0;
  if (open.length >= 2) {
    const [first, second] = rnd.pickSome(open, 2);
    await dismissSopFinding(first._id, 'Accepted for now: the karkun is on leave.', user);
    dismissed += 1;
    const ncr = (await raiseNcrFromSopFinding(second._id, { severity: KarkunNcrSeverity.MINOR }, NCR_ACCESS, user))!;
    await backdateRecord(KarkunNcrs, ncr._id, foundAt, { raisedOn: karachiTime(notAfter(ctx, ctx.toDate), 0) });
    await backdateAuditLogs(ncr._id, foundAt);
    raised += 1;
  }

  summary
    .add('SOP rules checked', checks.length)
    .add('SOP findings', Math.max(0, after - before))
    .add('SOP findings dismissed', dismissed)
    .add('NCRs from SOP findings', raised);
  summary.message('SOP findings show what the standard checks find in the data as it is today (no AI is used).');
}
