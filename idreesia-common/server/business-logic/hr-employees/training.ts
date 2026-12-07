import { addDays, endOfDay, startOfDay, subDays } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  AppraisalStatus,
  CompetenceSource,
  CompetenceStatus,
  TRAINING_ATTENDANCES,
  TRAINING_DELIVERY_TYPES,
  EFFECTIVENESS_RATING_LABELS,
  TRAINING_RESULTS,
  TrainingAttendance,
  TrainingResult,
  TrainingSessionStatus,
  type CompetenceStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  Competencies,
  EmployeeCompetences,
  TrainingCourses,
  TrainingSessions,
  type TrainingAttendee,
  type TrainingSessionDocument,
} from 'meteor/idreesia-common/server/collections/hr';

import { getHrQmsSettings } from '../admin/system-settings';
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
import { assertCompetencyLinks, requireCompetencyLevel } from './competencies';
import {
  CURRENT_EMPLOYEE_SELECTOR,
  getSkillsMatrix,
  recordCompetence,
} from './employee-competences';

/*
 * Training: courses (Setup → Training Courses) and their sessions.
 *
 * A session is planned with its attendees, then completed or cancelled.
 * Completing it records each attendee's attendance and result; everyone
 * who attended and passed gets the course's competencies, in the same
 * transaction, dated the day the session ended.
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

export interface TrainingCourseValues {
  title: string;
  description?: string | null;
  competencies: { competencyId: string; level: number }[];
  durationHours?: number | null;
  deliveryType: string;
  isActive: boolean;
}

function cleanCourse(values: TrainingCourseValues) {
  if (!(TRAINING_DELIVERY_TYPES as string[]).includes(values.deliveryType)) {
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
      level: requireCompetencyLevel(link.level),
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

export async function createTrainingCourse(values: TrainingCourseValues, user: ActingUser) {
  const doc = cleanCourse(values);
  return runInTransaction(async () => {
    await assertCompetencyLinks(doc.competencies.map(link => link.competencyId));
    const date = new Date();
    const _id = await TrainingCourses.insertAsync({
      ...(withoutNulls(doc).set as typeof doc),
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_TRAINING_COURSE, _id, OperationType.CREATE, user, doc);
    return TrainingCourses.findOneAsync(_id);
  });
}

export async function updateTrainingCourse(
  _id: string,
  values: TrainingCourseValues,
  user: ActingUser
) {
  const doc = cleanCourse(values);
  return runInTransaction(async () => {
    const course = await TrainingCourses.findOneAsync(_id);
    if (!course) throw hrError('NOT_FOUND', 'That course was not found.');
    await assertCompetencyLinks(
      doc.competencies.map(link => link.competencyId),
      course.competencies.map(link => link.competencyId)
    );
    const { set, unset } = withoutNulls(doc);
    await TrainingCourses.updateAsync(_id, {
      $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
      ...(Object.keys(unset).length ? { $unset: unset } : {}),
    });
    await audit(EntityType.HR_TRAINING_COURSE, _id, OperationType.UPDATE, user, doc);
    return TrainingCourses.findOneAsync(_id);
  });
}

export async function countTrainingCourseUses(courseId: string) {
  return TrainingSessions.find({ courseId }).countAsync();
}

/** Removes a course with no sessions; one with sessions can only be deactivated. */
export async function removeTrainingCourse(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countTrainingCourseUses(_id)) > 0) {
      throw hrError(
        'CONFLICT',
        'This course has training sessions. Mark it inactive instead.'
      );
    }
    const removed = await TrainingCourses.removeAsync(_id);
    if (removed) {
      await audit(EntityType.HR_TRAINING_COURSE, _id, OperationType.DELETE, user, {});
    }
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Sessions
// ---------------------------------------------------------------------------

export interface TrainingSessionValues {
  title?: string | null;
  scheduledOn: DateInput;
  endsOn?: DateInput;
  trainerPersonId?: string | null;
  trainerName?: string | null;
  venue?: string | null;
  remarks?: string | null;
}

async function cleanSession(values: TrainingSessionValues, defaultTitle: string) {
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
  const session = await TrainingSessions.findOneAsync(_id);
  if (!session) throw hrError('NOT_FOUND', 'That training session was not found.');
  return session;
}

function assertPlanned(session: TrainingSessionDocument) {
  if (session.status !== TrainingSessionStatus.PLANNED) {
    throw hrError('CONFLICT', 'Only a planned session can be changed.');
  }
}

/** Throws unless every one of these people is a current employee. */
async function assertCurrentEmployees(personIds: string[]) {
  const unique = [...new Set(personIds)];
  if (!unique.length) return;
  const found = await People.find(
    { _id: { $in: unique }, ...CURRENT_EMPLOYEE_SELECTOR },
    { fields: { _id: 1 } }
  ).countAsync();
  if (found !== unique.length) {
    throw hrError('BAD_USER_INPUT', 'Only current employees can attend training.');
  }
}

export async function createTrainingSession(
  values: TrainingSessionValues & { courseId: string; attendeePersonIds?: string[] | null },
  user: ActingUser
) {
  return runInTransaction(async () => {
    const course = await TrainingCourses.findOneAsync(values.courseId);
    if (!course) throw hrError('NOT_FOUND', 'That course was not found.');
    if (!course.isActive) throw hrError('BAD_USER_INPUT', `${course.title} is inactive.`);
    const doc = await cleanSession(values, course.title);
    const personIds = [...new Set(values.attendeePersonIds ?? [])];
    await assertCurrentEmployees(personIds);
    const date = new Date();
    const _id = await TrainingSessions.insertAsync({
      courseId: course._id,
      ...(withoutNulls(doc).set as typeof doc),
      status: TrainingSessionStatus.PLANNED,
      attendees: personIds.map(personId => ({ personId })),
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.CREATE, user, {
      courseId: course._id,
      ...doc,
      attendees: personIds,
    });
    return TrainingSessions.findOneAsync(_id);
  });
}

/** Changes a planned session's details. */
export async function updateTrainingSession(
  _id: string,
  version: number,
  values: TrainingSessionValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    const course = await TrainingCourses.findOneAsync(session.courseId);
    const doc = await cleanSession(values, course?.title ?? session.title);
    const { set, unset } = withoutNulls(doc);
    const changed = await TrainingSessions.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version }, status: TrainingSessionStatus.PLANNED },
      {
        $set: { ...set, updatedAt: new Date(), updatedBy: user._id },
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', 'This session was changed by someone else. Reload and try again.');
    }
    await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.UPDATE, user, doc);
    return TrainingSessions.findOneAsync(_id);
  });
}

/** Adds people to a planned session; people already on it are skipped. */
export async function addTrainingAttendees(
  _id: string,
  personIds: string[],
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(_id);
    assertPlanned(session);
    await assertCurrentEmployees(personIds);
    const existing = new Set(session.attendees.map(attendee => attendee.personId));
    const added = [...new Set(personIds)].filter(personId => !existing.has(personId));
    if (added.length) {
      await moveStatus(
        TrainingSessions as never,
        _id,
        [TrainingSessionStatus.PLANNED],
        { attendees: [...session.attendees, ...added.map(personId => ({ personId }))] },
        user,
        'This training session'
      );
      await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
        addedAttendees: added,
      });
    }
    return TrainingSessions.findOneAsync(_id);
  });
}

export async function removeTrainingAttendee(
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
        TrainingSessions as never,
        _id,
        [TrainingSessionStatus.PLANNED],
        { attendees },
        user,
        'This training session'
      );
      await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
        removedAttendee: personId,
      });
    }
    return TrainingSessions.findOneAsync(_id);
  });
}

export async function cancelTrainingSession(
  _id: string,
  cancellationReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await requireSession(_id);
    const fields = {
      status: TrainingSessionStatus.CANCELLED,
      cancelledAt: new Date(),
      cancelledBy: user._id,
      ...(cleanText(cancellationReason)
        ? { cancellationReason: cleanText(cancellationReason) }
        : {}),
    };
    await moveStatus(
      TrainingSessions as never,
      _id,
      [TrainingSessionStatus.PLANNED],
      fields,
      user,
      'This training session'
    );
    await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.UPDATE, user, fields);
    return TrainingSessions.findOneAsync(_id);
  });
}

export interface AttendeeResultInput {
  personId: string;
  attendance: string;
  result?: string | null;
  score?: number | null;
  remarks?: string | null;
}

function cleanResults(
  session: TrainingSessionDocument,
  results: AttendeeResultInput[]
): TrainingAttendee[] {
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
    const input = byPerson.get(personId) as AttendeeResultInput;
    if (!(TRAINING_ATTENDANCES as string[]).includes(input.attendance)) {
      throw hrError('BAD_USER_INPUT', 'Please give the attendance of every attendee.');
    }
    const present = input.attendance === TrainingAttendance.PRESENT;
    // Someone absent wasn't assessed.
    const result = present ? (input.result ?? TrainingResult.NOT_ASSESSED) : TrainingResult.NOT_ASSESSED;
    if (!(TRAINING_RESULTS as string[]).includes(result)) {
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
 * Everyone present who passed, and is still employed, gets each active
 * competency of the course, dated the day the session ended. A renewal
 * never lowers the level of a current, unexpired record.
 */
export async function completeTrainingSession(
  _id: string,
  version: number,
  results: AttendeeResultInput[],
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
      TrainingSessions as never,
      _id,
      [TrainingSessionStatus.PLANNED],
      {
        status: TrainingSessionStatus.COMPLETED,
        attendees,
        completedAt: new Date(),
        completedBy: user._id,
      },
      user,
      'This training session'
    );

    const course = await TrainingCourses.findOneAsync(session.courseId);
    const passed = attendees
      .filter(a => a.attendance === TrainingAttendance.PRESENT && a.result === TrainingResult.PASS)
      .map(a => a.personId);
    const links = course?.competencies ?? [];
    let granted = 0;
    if (passed.length && links.length) {
      const [employed, activeCompetencies, current] = await Promise.all([
        People.find(
          { _id: { $in: passed }, ...CURRENT_EMPLOYEE_SELECTOR },
          { fields: { _id: 1 } }
        ).fetchAsync() as Promise<Array<{ _id: string }>>,
        Competencies.find({
          _id: { $in: links.map(link => link.competencyId) },
          isActive: true,
        }).fetchAsync(),
        EmployeeCompetences.find({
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
      for (const { _id: personId } of employed) {
        for (const link of links) {
          if (activeIds.has(link.competencyId)) {
            const existing = current.find(
              record => record.personId === personId && record.competencyId === link.competencyId
            );
            const stillValid =
              !!existing && (!existing.expiresOn || existing.expiresOn >= startOfDay(achievedOn));
            await recordCompetence(
              {
                personId,
                competencyId: link.competencyId,
                level: stillValid && existing ? Math.max(link.level, existing.level) : link.level,
                achievedOn,
                remarks: `Training: ${session.title}`,
              },
              user,
              { source: CompetenceSource.TRAINING, trainingSessionId: _id }
            );
            granted += 1;
          }
        }
      }
    }
    await audit(EntityType.HR_TRAINING_SESSION, _id, OperationType.UPDATE, user, {
      status: TrainingSessionStatus.COMPLETED,
      attendees,
      competencesRecorded: granted,
    });
    return TrainingSessions.findOneAsync(_id);
  });
}

export interface TrainingSessionFilter {
  statuses?: string[] | null;
  courseId?: string | null;
  personId?: string | null;
  /** YYYY-MM-DD or milliseconds; sessions on or after. */
  fromDate?: DateInput;
  toDate?: DateInput;
  /**
   * Completed sessions whose effectiveness check is due (completed at least
   * the configured number of days ago) and someone present still has none.
   */
  effectivenessDue?: boolean | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchTrainingSessions(filter: TrainingSessionFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.effectivenessDue) {
    const { trainingEffectivenessDays } = await getHrQmsSettings();
    selector.status = TrainingSessionStatus.COMPLETED;
    selector.completedAt = { $lte: subDays(endOfDay(new Date()), trainingEffectivenessDays) };
    selector.attendees = {
      $elemMatch: { attendance: TrainingAttendance.PRESENT, effectiveness: null },
    };
  }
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
    TrainingSessions.find(selector, {
      sort: { scheduledOn: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    TrainingSessions.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}


// ---------------------------------------------------------------------------
// Effectiveness
// ---------------------------------------------------------------------------

/** When a completed session's effectiveness check falls due. */
export function getEffectivenessDueDate(
  session: Pick<TrainingSessionDocument, 'status' | 'completedAt'>,
  trainingEffectivenessDays: number
) {
  if (session.status !== TrainingSessionStatus.COMPLETED || !session.completedAt) return null;
  return startOfDay(addDays(session.completedAt, trainingEffectivenessDays));
}

export interface TrainingEffectivenessInput {
  rating: number;
  remarks?: string | null;
  evaluatedOn?: DateInput;
}

/**
 * Records (or replaces) how well the training worked for one attendee who
 * was present at a completed session, rated 1 to 5.
 */
export async function recordTrainingEffectiveness(
  sessionId: string,
  personId: string,
  values: TrainingEffectivenessInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const session = await requireSession(sessionId);
    if (session.status !== TrainingSessionStatus.COMPLETED) {
      throw hrError('BAD_USER_INPUT', 'Effectiveness is recorded only for completed sessions.');
    }
    const attendee = session.attendees.find(item => item.personId === personId);
    if (!attendee) throw hrError('NOT_FOUND', 'That person did not attend this session.');
    if (attendee.attendance !== TrainingAttendance.PRESENT) {
      throw hrError('BAD_USER_INPUT', 'Effectiveness is recorded only for people who attended.');
    }
    const rating = Number(values.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > EFFECTIVENESS_RATING_LABELS.length) {
      throw hrError(
        'BAD_USER_INPUT',
        `The rating is from 1 to ${EFFECTIVENESS_RATING_LABELS.length}.`
      );
    }
    // A picked date is already the start of the user's day: keep it as sent.
    const evaluatedOn = parseHrDate(values.evaluatedOn) ?? startOfDay(new Date());
    if (evaluatedOn > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    if (evaluatedOn < startOfDay(session.scheduledOn)) {
      throw hrError('BAD_USER_INPUT', 'The date can not be before the session.');
    }
    const remarks = cleanText(values.remarks);
    const effectiveness = {
      rating,
      ...(remarks ? { remarks } : {}),
      evaluatedOn,
      evaluatedBy: user._id,
    };
    await TrainingSessions.updateAsync(
      { _id: { $eq: sessionId }, 'attendees.personId': personId },
      {
        $set: {
          'attendees.$.effectiveness': effectiveness,
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        $inc: { version: 1 },
      }
    );
    await audit(EntityType.HR_TRAINING_SESSION, sessionId, OperationType.UPDATE, user, {
      personId,
      effectiveness,
    });
    return TrainingSessions.findOneAsync(sessionId);
  });
}

// ---------------------------------------------------------------------------
// Training needs
// ---------------------------------------------------------------------------

const NEED_STATUSES: CompetenceStatusValue[] = [
  CompetenceStatus.MISSING,
  CompetenceStatus.BELOW_LEVEL,
  CompetenceStatus.EXPIRED,
  CompetenceStatus.EXPIRING,
];

export interface TrainingNeedPerson {
  personId: string;
  competencyIds: string[];
  /** The latest appraisal that recommended the course, if any. */
  appraisalId?: string | null;
}

export interface TrainingNeed {
  courseId: string;
  people: TrainingNeedPerson[];
}

const RECOMMENDING_APPRAISAL_STATUSES = [
  AppraisalStatus.REVIEWED,
  AppraisalStatus.ACKNOWLEDGED,
  AppraisalStatus.CLOSED,
];

/**
 * Courses recommended by reviewed appraisals of current employees (of the
 * job, when given), keyed by course, then person, to the latest appraisal.
 * A recommendation is met once the person passes a completed session of the
 * course after the appraisal was reviewed.
 */
async function getAppraisalRecommendations(jobId?: string | null) {
  const appraisals = await Appraisals.find(
    {
      status: { $in: RECOMMENDING_APPRAISAL_STATUSES },
      'recommendedCourseIds.0': { $exists: true },
    },
    { fields: { personId: 1, recommendedCourseIds: 1, reviewedAt: 1 }, sort: { reviewedAt: 1 } }
  ).fetchAsync();
  const byCourse = new Map<string, Map<string, string>>();
  if (!appraisals.length) return byCourse;

  const personIds = [...new Set(appraisals.map(appraisal => appraisal.personId))];
  const employed = (await People.find(
    {
      _id: { $in: personIds },
      ...CURRENT_EMPLOYEE_SELECTOR,
      ...(jobId ? { 'employeeData.jobId': jobId } : {}),
    },
    { fields: { _id: 1 } }
  ).fetchAsync()) as Array<{ _id: string }>;
  const employedIds = new Set(employed.map(person => person._id));
  if (!employedIds.size) return byCourse;

  const courseIds = [...new Set(appraisals.flatMap(appraisal => appraisal.recommendedCourseIds ?? []))];
  const sessions = await TrainingSessions.find(
    {
      status: TrainingSessionStatus.COMPLETED,
      courseId: { $in: courseIds },
      'attendees.personId': { $in: [...employedIds] },
    },
    { fields: { courseId: 1, completedAt: 1, attendees: 1 } }
  ).fetchAsync();
  const passedSince = (personId: string, courseId: string, since: Date) =>
    sessions.some(
      session =>
        session.courseId === courseId &&
        !!session.completedAt &&
        session.completedAt >= since &&
        session.attendees.some(
          attendee =>
            attendee.personId === personId &&
            attendee.attendance === TrainingAttendance.PRESENT &&
            attendee.result === TrainingResult.PASS
        )
    );

  // Sorted oldest first, so the latest appraisal wins.
  appraisals.forEach(appraisal => {
    if (!employedIds.has(appraisal.personId)) return;
    const reviewedAt = appraisal.reviewedAt ?? new Date(0);
    (appraisal.recommendedCourseIds ?? []).forEach(courseId => {
      if (passedSince(appraisal.personId, courseId, reviewedAt)) return;
      if (!byCourse.has(courseId)) byCourse.set(courseId, new Map());
      byCourse.get(courseId)!.set(appraisal.personId, appraisal._id);
    });
  });
  return byCourse;
}

/**
 * Who needs which course: current employees (of the job, or of every job
 * that requires something) with a gap against their job's requirements,
 * grouped by each active course that gives the competency at the required
 * level, plus whoever a reviewed appraisal recommended the course for. A
 * person can appear under several courses. Courses with the most people
 * come first.
 */
export async function getTrainingNeeds(
  { jobId }: { jobId?: string | null } = {}
): Promise<TrainingNeed[]> {
  const [matrix, courses, recommendations] = await Promise.all([
    getSkillsMatrix({ jobIds: jobId ? [jobId] : null }),
    TrainingCourses.find({ isActive: true }, { sort: { title: 1 } }).fetchAsync(),
    getAppraisalRecommendations(jobId),
  ]);
  const needs = courses
    .map(course => {
      const people = matrix.rows.flatMap(row => {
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
      });
      const recommended = recommendations.get(course._id) ?? new Map<string, string>();
      const withAppraisals: TrainingNeedPerson[] = people.map(person => ({
        ...person,
        appraisalId: recommended.get(person.personId) ?? null,
      }));
      recommended.forEach((appraisalId, personId) => {
        if (!people.some(person => person.personId === personId)) {
          withAppraisals.push({ personId, competencyIds: [], appraisalId });
        }
      });
      return { courseId: course._id, people: withAppraisals };
    })
    .filter(need => need.people.length > 0);
  return needs.sort((a, b) => b.people.length - a.people.length);
}
