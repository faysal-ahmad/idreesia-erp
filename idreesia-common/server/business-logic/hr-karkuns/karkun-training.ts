import { endOfDay, startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  KARKUN_TRAINING_ATTENDANCES,
  KARKUN_TRAINING_DELIVERY_TYPES,
  KARKUN_TRAINING_RESULTS,
  KarkunCompetenceSource,
  KarkunCompetenceStatus,
  KarkunTrainingAttendance,
  KarkunTrainingResult,
  KarkunTrainingSessionStatus,
  type KarkunCompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  KarkunCompetences,
  KarkunCompetencies,
  KarkunTrainingCourses,
  KarkunTrainingSessions,
  type KarkunTrainingAttendee,
  type KarkunTrainingSessionDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { createAuditLog } from '../common/audit-logs';
import { moveStatus } from '../purchasing/internal';
import { hrError } from '../hr-common/errors';
import {
  cleanText,
  parseHrDate,
  requireHrDate,
  requireText,
  type ActingUser,
} from '../hr-common/internal';
import {
  assertKarkunCompetencyLinks,
  requireKarkunCompetencyLevel,
} from './karkun-competencies';
import {
  CURRENT_KARKUN_SELECTOR,
  getKarkunSkillsMatrix,
  recordKarkunCompetence,
} from './karkun-competences';

/*
 * Karkun training: courses (HR - Karkuns → Setup → Training Courses) and
 * their sessions. Kept apart from HR - Employees training.
 *
 * A session is planned with its attendees (karkuns), then completed or
 * cancelled. Completing it records each attendee's attendance and result;
 * everyone who attended and passed gets the course's competencies, in the
 * same transaction, dated the day the session ended.
 */

type DateInput = string | number | Date | null | undefined;

const audit = (
  entityType: string,
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

// ---------------------------------------------------------------------------
// Courses
// ---------------------------------------------------------------------------

export interface KarkunTrainingCourseValues {
  title: string;
  description?: string | null;
  competencies: { competencyId: string; level: number }[];
  durationHours?: number | null;
  deliveryType: string;
  isActive: boolean;
}

function cleanCourse(values: KarkunTrainingCourseValues) {
  if (!(KARKUN_TRAINING_DELIVERY_TYPES as string[]).includes(values.deliveryType)) {
    throw hrError('BAD_USER_INPUT', 'Please choose how the course is delivered.');
  }
  let durationHours: number | null = null;
  if (values.durationHours != null) {
    durationHours = Number(values.durationHours);
    if (!Number.isFinite(durationHours) || durationHours < 0) {
      throw hrError('BAD_USER_INPUT', 'The duration must be zero or more hours.');
    }
  }
  return {
    title: requireText(values.title, 'Title'),
    description: cleanText(values.description) ?? null,
    competencies: (values.competencies ?? []).map(link => ({
      competencyId: requireText(link.competencyId, 'The competency'),
      level: requireKarkunCompetencyLevel(link.level),
    })),
    durationHours,
    deliveryType: values.deliveryType,
    isActive: !!values.isActive,
  };
}

const withoutNulls = (doc: Record<string, unknown>) => {
  const set: Record<string, unknown> = {};
  const unset: Record<string, ''> = {};
  Object.entries(doc).forEach(([key, value]) => {
    if (value === null || value === undefined) unset[key] = '';
    else set[key] = value;
  });
  return { set, unset };
};

export async function createKarkunTrainingCourse(values: KarkunTrainingCourseValues, user: ActingUser) {
  const doc = cleanCourse(values);
  return runInTransaction(async () => {
    await assertKarkunCompetencyLinks(doc.competencies.map(link => link.competencyId));
    const date = new Date();
    const _id = await KarkunTrainingCourses.insertAsync({
      ...(withoutNulls(doc).set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_TRAINING_COURSE, _id, OperationType.CREATE, user, doc);
    return KarkunTrainingCourses.findOneAsync(_id);
  });
}

export async function updateKarkunTrainingCourse(
  _id: string,
  values: KarkunTrainingCourseValues,
  user: ActingUser
) {
  const doc = cleanCourse(values);
  return runInTransaction(async () => {
    const course = await KarkunTrainingCourses.findOneAsync(_id);
    if (!course) throw hrError('NOT_FOUND', 'That course was not found.');
    await assertKarkunCompetencyLinks(
      doc.competencies.map(link => link.competencyId),
      course.competencies.map(link => link.competencyId)
    );
    const { set, unset } = withoutNulls(doc);
    await KarkunTrainingCourses.updateAsync(_id, {
      $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    });
    await audit(EntityType.HR_KARKUN_TRAINING_COURSE, _id, OperationType.UPDATE, user, doc);
    return KarkunTrainingCourses.findOneAsync(_id);
  });
}

export async function countKarkunTrainingCourseUses(courseId: string) {
  return KarkunTrainingSessions.find({ courseId }).countAsync();
}

/** Removes a course with no sessions; one with sessions can only be deactivated. */
export async function removeKarkunTrainingCourse(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countKarkunTrainingCourseUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This course has training sessions. Mark it inactive instead.'
      );
    }
    const removed = await KarkunTrainingCourses.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_KARKUN_TRAINING_COURSE, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export interface KarkunTrainingSessionValues {
  title?: string | null;
  scheduledOn: DateInput;
  endsOn?: DateInput;
  trainerPersonId?: string | null;
  trainerName?: string | null;
  venue?: string | null;
  remarks?: string | null;
}

async function cleanSession(values: KarkunTrainingSessionValues, defaultTitle: string) {
  const scheduledOn = requireHrDate(values.scheduledOn, 'session date');
  const endsOn = parseHrDate(values.endsOn);
  if (endsOn && startOfDay(endsOn) < startOfDay(scheduledOn)) {
    throw hrError('BAD_USER_INPUT', 'The session can not end before it starts.');
  }
  const trainerPersonId = cleanText(values.trainerPersonId) ?? null;
  if (trainerPersonId && !(await People.findOneAsync(trainerPersonId, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'The trainer was not found.');
  }
  return {
    title: cleanText(values.title) ? requireText(values.title, 'Title') : defaultTitle,
    scheduledOn,
    endsOn,
    trainerPersonId,
    trainerName: trainerPersonId ? null : (cleanText(values.trainerName) ?? null),
    venue: cleanText(values.venue) ?? null,
    remarks: cleanText(values.remarks) ?? null,
  };
}

async function requireSession(_id: string) {
  const session = await KarkunTrainingSessions.findOneAsync(_id);
  if (!session) throw hrError('NOT_FOUND', 'That training session was not found.');
  return session;
}

function assertPlanned(session: KarkunTrainingSessionDocument) {
  if (session.status !== KarkunTrainingSessionStatus.PLANNED) {
    throw hrError('CONFLICT', 'Only a planned session can be changed.');
  }
}

/** Throws unless every one of these people is a karkun. */
async function assertKarkuns(personIds: string[]) {
  const unique = [...new Set(personIds)];
  if (!unique.length) return;
  const found = await People.find(
    { _id: { $in: unique }, ...CURRENT_KARKUN_SELECTOR },
    { fields: { _id: 1 } }
  ).countAsync();
  if (found !== unique.length) {
    throw hrError('BAD_USER_INPUT', 'Only karkuns can attend karkun training.');
  }
}

export async function createKarkunTrainingSession(
  values: KarkunTrainingSessionValues & { courseId: string; attendeePersonIds?: string[] | null },
  user: ActingUser
) {
  return runInTransaction(async () => {
    const course = await KarkunTrainingCourses.findOneAsync(values.courseId);
    if (!course) throw hrError('NOT_FOUND', 'That course was not found.');
    if (!course.isActive) throw hrError('BAD_USER_INPUT', `${course.title} is inactive.`);
    const doc = await cleanSession(values, course.title);
    const personIds = [...new Set(values.attendeePersonIds ?? [])];
    await assertKarkuns(personIds);
    const date = new Date();
    const _id = await KarkunTrainingSessions.insertAsync({
      courseId: course._id,
      ...(withoutNulls(doc).set as typeof doc),
      status: KarkunTrainingSessionStatus.PLANNED,
      attendees: personIds.map(personId => ({ personId })),
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.CREATE, user, {
      courseId: course._id,
      ...doc,
      attendees: personIds,
    });
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

/** Changes a planned session's details. */
export async function updateKarkunTrainingSession(
  _id: string,
  version: number,
  values: KarkunTrainingSessionValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    const course = await KarkunTrainingCourses.findOneAsync(session.courseId);
    const doc = await cleanSession(values, course?.title ?? session.title);
    const { set, unset } = withoutNulls(doc);
    const changed = await KarkunTrainingSessions.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version }, status: KarkunTrainingSessionStatus.PLANNED },
      {
        $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', 'This session was changed by someone else. Reload and try again.');
    }
    await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.UPDATE, user, doc);
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

/** Adds people to a planned session; people already on it are skipped. */
export async function addKarkunTrainingAttendees(
  _id: string,
  personIds: string[],
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    await assertKarkuns(personIds);
    const existing = new Set(session.attendees.map(attendee => attendee.personId));
    const added = [...new Set(personIds)].filter(personId => !existing.has(personId));
    if (added.length) {
      await moveStatus(
        KarkunTrainingSessions as never,
        _id,
        [KarkunTrainingSessionStatus.PLANNED],
        { attendees: [...session.attendees, ...added.map(personId => ({ personId }))] },
        user,
        'This training session'
      );
      await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
        addedAttendees: added,
      });
    }
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

export async function removeKarkunTrainingAttendee(
  _id: string,
  personId: string,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    const attendees = session.attendees.filter(attendee => attendee.personId !== personId);
    if (attendees.length !== session.attendees.length) {
      await moveStatus(
        KarkunTrainingSessions as never,
        _id,
        [KarkunTrainingSessionStatus.PLANNED],
        { attendees },
        user,
        'This training session'
      );
      await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
        removedAttendee: personId,
      });
    }
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

export async function cancelKarkunTrainingSession(
  _id: string,
  cancellationReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireSession(_id);
    const fields = {
      status: KarkunTrainingSessionStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelledBy: user._id,
      ...(cleanText(cancellationReason)
        ? { cancellationReason: cleanText(cancellationReason) }
        : {}),
    };
    await moveStatus(
      KarkunTrainingSessions as never,
      _id,
      [KarkunTrainingSessionStatus.PLANNED],
      fields,
      user,
      'This training session'
    );
    await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.UPDATE, user, fields);
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

export interface KarkunAttendeeResultInput {
  personId: string;
  attendance: string;
  result?: string | null;
  score?: number | null;
  remarks?: string | null;
}

function cleanResults(
  session: KarkunTrainingSessionDocument,
  results: KarkunAttendeeResultInput[]
): KarkunTrainingAttendee[] {
  const byPerson = new Map((results ?? []).map(result => [result.personId, result]));
  if (byPerson.size !== (results ?? []).length) {
    throw hrError('BAD_USER_INPUT', 'Each attendee can only have one result.');
  }
  if (
    byPerson.size !== session.attendees.length ||
    session.attendees.some(attendee => !byPerson.has(attendee.personId))
  ) {
    throw hrError('BAD_USER_INPUT', 'Please give the attendance of every attendee.');
  }
  return session.attendees.map(({ personId }) => {
    const input = byPerson.get(personId) as KarkunAttendeeResultInput;
    if (!(KARKUN_TRAINING_ATTENDANCES as string[]).includes(input.attendance)) {
      throw hrError('BAD_USER_INPUT', 'Please give the attendance of every attendee.');
    }
    const present = input.attendance === KarkunTrainingAttendance.PRESENT;
    // Someone absent wasn't assessed.
    const result = present ? (input.result ?? KarkunTrainingResult.NOT_ASSESSED) : KarkunTrainingResult.NOT_ASSESSED;
    if (!(KARKUN_TRAINING_RESULTS as string[]).includes(result)) {
      throw hrError('BAD_USER_INPUT', 'That result is not valid.');
    }
    let score: number | null = null;
    if (present && input.score != null) {
      score = Number(input.score);
      if (!Number.isFinite(score) || score < 0) {
        throw hrError('BAD_USER_INPUT', 'A score must be zero or more.');
      }
    }
    const remarks = cleanText(input.remarks);
    return {
      personId,
      attendance: input.attendance,
      result,
      ...(score != null ? { score } : {}),
      ...(remarks ? { remarks } : {}),
    };
  });
}

/**
 * Completes a planned session with each attendee's attendance and result.
 * Everyone present who passed, and is still a karkun, gets each active
 * competency of the course, dated the day the session ended. A renewal
 * never lowers the level of a current, unexpired record.
 */
export async function completeKarkunTrainingSession(
  _id: string,
  version: number,
  results: KarkunAttendeeResultInput[],
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    if (session.version !== version) {
      throw hrError('CONFLICT', 'This session was changed by someone else. Reload and try again.');
    }
    if (!session.attendees.length) {
      throw hrError('BAD_USER_INPUT', 'Add the attendees before completing the session.');
    }
    if (startOfDay(session.scheduledOn) > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'A session can not be completed before it takes place.');
    }
    const attendees = cleanResults(session, results);
    await moveStatus(
      KarkunTrainingSessions as never,
      _id,
      [KarkunTrainingSessionStatus.PLANNED],
      {
        status: KarkunTrainingSessionStatus.COMPLETED,
        attendees,
        completedAt: new Date(),
        completedBy: user._id,
      },
      user,
      'This training session'
    );

    const course = await KarkunTrainingCourses.findOneAsync(session.courseId);
    const passed = attendees
      .filter(a => a.attendance === KarkunTrainingAttendance.PRESENT && a.result === KarkunTrainingResult.PASS)
      .map(a => a.personId);
    const links = course?.competencies ?? [];
    let granted = 0;
    if (passed.length && links.length) {
      const [karkuns, activeCompetencies, current] = await Promise.all([
        People.find(
          { _id: { $in: passed }, ...CURRENT_KARKUN_SELECTOR },
          { fields: { _id: 1 } }
        ).fetchAsync() as Promise<Array<{ _id: string }>>,
        KarkunCompetencies.find({
          _id: { $in: links.map(link => link.competencyId) },
          isActive: true,
        }).fetchAsync(),
        KarkunCompetences.find({
          personId: { $in: passed },
          competencyId: { $in: links.map(link => link.competencyId) },
          isCurrent: true,
        }).fetchAsync(),
      ]);
      const activeIds = new Set(activeCompetencies.map(competency => competency._id));
      // The day it ended; today, when it is completed before its last day.
      const ended = session.endsOn ?? session.scheduledOn;
      const now = new Date();
      const achievedOn = ended > now ? now : ended;
      for (const { _id: personId } of karkuns) {
        for (const link of links) {
          if (activeIds.has(link.competencyId)) {
            const existing = current.find(
              record => record.personId === personId && record.competencyId === link.competencyId
            );
            const stillValid =
              !!existing && (!existing.expiresOn || existing.expiresOn >= startOfDay(achievedOn));
            await recordKarkunCompetence(
              {
                personId,
                competencyId: link.competencyId,
                level: stillValid && existing ? Math.max(link.level, existing.level) : link.level,
                achievedOn,
                remarks: `Training: ${session.title}`,
              },
              user,
              { source: KarkunCompetenceSource.TRAINING, trainingSessionId: _id }
            );
            granted += 1;
          }
        }
      }
    }
    await audit(EntityType.HR_KARKUN_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
      status: KarkunTrainingSessionStatus.COMPLETED,
      attendees,
      competencesRecorded: granted,
    });
    return KarkunTrainingSessions.findOneAsync(_id);
  });
}

export interface KarkunTrainingSessionFilter {
  statuses?: string[] | null;
  courseId?: string | null;
  personId?: string | null;
  /** YYYY-MM-DD or milliseconds; sessions on or after. */
  fromDate?: DateInput;
  toDate?: DateInput;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchKarkunTrainingSessions(filter: KarkunTrainingSessionFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.courseId) selector.courseId = filter.courseId;
  if (filter.personId) selector['attendees.personId'] = filter.personId;
  const fromDate = parseHrDate(filter.fromDate);
  const toDate = parseHrDate(filter.toDate);
  if (fromDate || toDate) {
    selector.scheduledOn = {
      ...(fromDate ? { $gte: startOfDay(fromDate) } : {}),
      ...(toDate ? { $lte: endOfDay(toDate) } : {}),
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    KarkunTrainingSessions.find(selector, {
      sort: { scheduledOn: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    KarkunTrainingSessions.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

// ---------------------------------------------------------------------------
// Training needs
// ---------------------------------------------------------------------------

const NEED_STATUSES: KarkunCompetenceStatusValue[] = [
  KarkunCompetenceStatus.MISSING,
  KarkunCompetenceStatus.BELOW_LEVEL,
  KarkunCompetenceStatus.EXPIRED,
  KarkunCompetenceStatus.EXPIRING,
];

export interface KarkunTrainingNeedPerson {
  personId: string;
  competencyIds: string[];
}

export interface KarkunTrainingNeed {
  courseId: string;
  people: KarkunTrainingNeedPerson[];
}

/**
 * Who needs which course: karkuns (on the duty's teams, or on the teams of
 * every duty that requires something) with a gap against their duties'
 * requirements, grouped by each active course that gives the competency at
 * the required level. A karkun can appear under several courses. Courses
 * with the most people come first.
 */
export async function getKarkunTrainingNeeds(
  { dutyId }: { dutyId?: string | null } = {}
): Promise<KarkunTrainingNeed[]> {
  const [matrix, courses] = await Promise.all([
    getKarkunSkillsMatrix({ dutyIds: dutyId ? [dutyId] : null }),
    KarkunTrainingCourses.find({ isActive: true }, { sort: { title: 1 } }).fetchAsync(),
  ]);
  const needs = courses
    .map(course => ({
      courseId: course._id,
      people: matrix.rows.flatMap(row => {
        const competencyIds = row.cells
          .filter(
            cell =>
              cell.isRequired &&
              NEED_STATUSES.includes(cell.status) &&
              course.competencies.some(
                link =>
                  link.competencyId === cell.competencyId &&
                  link.level >= (cell.requiredLevel ?? 0)
              )
          )
          .map(cell => cell.competencyId);
        return competencyIds.length ? [{ personId: row.personId, competencyIds }] : [];
      }),
    }))
    .filter(need => need.people.length > 0);
  return needs.sort((a, b) => b.people.length - a.people.length);
}
