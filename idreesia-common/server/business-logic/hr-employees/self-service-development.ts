import {
  AcknowledgementMethod,
  AppraisalStatus,
  TrainingSessionStatus,
} from 'meteor/idreesia-common/constants/hr/qms';
import { People, type PersonDocument } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  Competencies,
  EmployeeCompetences,
  TrainingCourses,
  TrainingSessions,
} from 'meteor/idreesia-common/server/collections/hr';

import { getHrQmsSettings } from '../admin/system-settings';
import { hrError } from '../hr-common/errors';
import { recordAppraisalAcknowledgement } from './appraisals';
import { competenceStatusOf, getCompetenceGaps } from './employee-competences';
import {
  getCurrentEmployeePerson,
  karachiDate,
  requireCurrentEmployee,
  type SelfServiceUser,
} from './self-service';

/*
 * Employee self-service: the signed-in employee's own development (My
 * Development in the mobile app). Their competences against their job, the
 * training sessions they were on, and their appraisals once reviewed, which
 * they can acknowledge themselves ('self').
 */

// ---------------------------------------------------------------------------
// Competences
// ---------------------------------------------------------------------------

export interface MyCompetence {
  competencyId: string;
  competencyName: string;
  category: string | null;
  /** Their job requires it. */
  isRequired: boolean;
  requiredLevel: number | null;
  isMandatory: boolean;
  /** Their current level; null when they don't hold it. */
  level: number | null;
  /** YYYY-MM-DD */
  achievedOn: string | null;
  expiresOn: string | null;
  /** met, expiring, below-level, expired or missing */
  status: string;
}

/**
 * The competences the employee's job requires (where they stand against
 * each), then any others they hold.
 */
export async function listMyCompetences(
  user: SelfServiceUser | null | undefined
): Promise<MyCompetence[]> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return [];
  const [gaps, records, { expiryWarningDays }] = await Promise.all([
    getCompetenceGaps(person._id),
    EmployeeCompetences.find({ personId: person._id, isCurrent: true }).fetchAsync(),
    getHrQmsSettings(),
  ]);
  const recordByCompetency = new Map(records.map(record => [record.competencyId, record]));
  const required = new Set(gaps.map(gap => gap.competencyId));
  const others = records.filter(record => !required.has(record.competencyId));
  const competencies = (await Competencies.find({
    _id: { $in: [...required, ...others.map(record => record.competencyId)] },
  }).fetchAsync()) as Array<{ _id: string; name: string; category?: string | null }>;
  const competencyById = new Map(competencies.map(competency => [competency._id, competency]));
  const today = new Date();

  const describe = (competencyId: string) => ({
    competencyId,
    competencyName: competencyById.get(competencyId)?.name ?? '',
    category: competencyById.get(competencyId)?.category ?? null,
    achievedOn: karachiDate(recordByCompetency.get(competencyId)?.achievedOn),
  });

  return [
    ...gaps.map(gap => ({
      ...describe(gap.competencyId),
      isRequired: true,
      requiredLevel: gap.requiredLevel,
      isMandatory: gap.isMandatory,
      level: gap.level,
      expiresOn: karachiDate(gap.expiresOn),
      status: gap.status,
    })),
    ...others
      .map(record => ({
        ...describe(record.competencyId),
        isRequired: false,
        requiredLevel: null,
        isMandatory: false,
        level: record.level,
        expiresOn: karachiDate(record.expiresOn),
        // Not required: only its expiry matters.
        status: competenceStatusOf({ requiredLevel: 0 }, record, today, expiryWarningDays),
      }))
      .sort((a, b) => a.competencyName.localeCompare(b.competencyName)),
  ];
}

// ---------------------------------------------------------------------------
// Training
// ---------------------------------------------------------------------------

export interface MyTrainingSession {
  _id: string;
  title: string;
  courseTitle: string | null;
  /** YYYY-MM-DD */
  scheduledOn: string | null;
  endsOn: string | null;
  venue: string | null;
  trainerName: string | null;
  /** planned or completed */
  status: string;
  /** present or absent, once completed */
  attendance: string | null;
  /** pass, fail or n/a */
  result: string | null;
  score: number | null;
  remarks: string | null;
}

interface TrainingSessionDoc {
  _id: string;
  courseId: string;
  title?: string | null;
  scheduledOn?: Date | null;
  endsOn?: Date | null;
  trainerPersonId?: string | null;
  trainerName?: string | null;
  venue?: string | null;
  status: string;
  attendees?: Array<{
    personId: string;
    attendance?: string | null;
    result?: string | null;
    score?: number | null;
    remarks?: string | null;
  }> | null;
}

/** The training sessions the employee was put on, newest first. Cancelled ones are left out. */
export async function listMyTrainingSessions(
  user: SelfServiceUser | null | undefined
): Promise<MyTrainingSession[]> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return [];
  const sessions = (await TrainingSessions.find(
    { 'attendees.personId': person._id, status: { $ne: TrainingSessionStatus.CANCELLED } },
    { sort: { scheduledOn: -1 } }
  ).fetchAsync()) as unknown as TrainingSessionDoc[];

  const [courses, trainers] = await Promise.all([
    TrainingCourses.find({
      _id: { $in: [...new Set(sessions.map(session => session.courseId))] },
    }).fetchAsync() as unknown as Promise<Array<{ _id: string; title: string }>>,
    People.find({
      _id: {
        $in: sessions.map(session => session.trainerPersonId).filter((id): id is string => !!id),
      },
    }).fetchAsync() as Promise<PersonDocument[]>,
  ]);
  const courseTitle = new Map(courses.map(course => [course._id, course.title]));
  const trainerName = new Map(trainers.map(trainer => [trainer._id, trainer.sharedData?.name]));

  return sessions.map(session => {
    const mine = session.attendees?.find(attendee => attendee.personId === person._id);
    const course = courseTitle.get(session.courseId) ?? null;
    return {
      _id: session._id,
      title: session.title || course || '',
      courseTitle: course,
      scheduledOn: karachiDate(session.scheduledOn),
      endsOn: karachiDate(session.endsOn),
      venue: session.venue ?? null,
      trainerName:
        session.trainerName ||
        (session.trainerPersonId ? trainerName.get(session.trainerPersonId) : null) ||
        null,
      status: session.status,
      attendance: mine?.attendance ?? null,
      result: mine?.result ?? null,
      score: mine?.score ?? null,
      remarks: mine?.remarks ?? null,
    };
  });
}

// ---------------------------------------------------------------------------
// Appraisals
// ---------------------------------------------------------------------------

/** The employee sees an appraisal once it has been reviewed. */
const VISIBLE_APPRAISAL_STATUSES: string[] = [
  AppraisalStatus.REVIEWED,
  AppraisalStatus.ACKNOWLEDGED,
  AppraisalStatus.CLOSED,
];

export interface MyAppraisalRating {
  title: string;
  description: string | null;
  weight: number | null;
  rating: number | null;
  /** The template's label for the rating, e.g. "Meets expectations". */
  ratingLabel: string | null;
  comments: string | null;
}

export interface MyAppraisal {
  _id: string;
  templateName: string;
  type: string;
  /** YYYY-MM-DD */
  periodFrom: string | null;
  periodTo: string | null;
  reviewerName: string | null;
  status: string;
  overallRating: number | null;
  ratings: MyAppraisalRating[];
  strengths: string | null;
  improvements: string | null;
  reviewerComments: string | null;
  reviewedAt: Date | null;
  acknowledgedAt: Date | null;
  /** 'self' or 'hr-recorded' */
  ackMethod: string | null;
  employeeComments: string | null;
}

interface AppraisalDoc {
  _id: string;
  personId: string;
  templateName: string;
  type: string;
  periodFrom?: Date | null;
  periodTo?: Date | null;
  reviewerPersonId?: string | null;
  ratingLabels?: string[] | null;
  ratings?: Array<{
    title: string;
    description?: string | null;
    weight?: number | null;
    rating?: number | null;
    comments?: string | null;
  }> | null;
  overallRating?: number | null;
  strengths?: string | null;
  improvements?: string | null;
  status: string;
  reviewedAt?: Date | null;
  reviewerComments?: string | null;
  acknowledgedAt?: Date | null;
  ackMethod?: string | null;
  employeeComments?: string | null;
}

async function toMyAppraisals(appraisals: AppraisalDoc[]): Promise<MyAppraisal[]> {
  const reviewerIds = appraisals
    .map(appraisal => appraisal.reviewerPersonId)
    .filter((id): id is string => !!id);
  const reviewers = reviewerIds.length
    ? ((await People.find({ _id: { $in: reviewerIds } }).fetchAsync()) as PersonDocument[])
    : [];
  const reviewerName = new Map(reviewers.map(reviewer => [reviewer._id, reviewer.sharedData?.name]));
  return appraisals.map(appraisal => ({
    _id: appraisal._id,
    templateName: appraisal.templateName,
    type: appraisal.type,
    periodFrom: karachiDate(appraisal.periodFrom),
    periodTo: karachiDate(appraisal.periodTo),
    reviewerName: (appraisal.reviewerPersonId && reviewerName.get(appraisal.reviewerPersonId)) || null,
    status: appraisal.status,
    overallRating: appraisal.overallRating ?? null,
    ratings: (appraisal.ratings ?? []).map(item => ({
      title: item.title,
      description: item.description ?? null,
      weight: item.weight ?? null,
      rating: item.rating ?? null,
      ratingLabel: item.rating ? appraisal.ratingLabels?.[item.rating - 1] ?? null : null,
      comments: item.comments ?? null,
    })),
    strengths: appraisal.strengths ?? null,
    improvements: appraisal.improvements ?? null,
    reviewerComments: appraisal.reviewerComments ?? null,
    reviewedAt: appraisal.reviewedAt ?? null,
    acknowledgedAt: appraisal.acknowledgedAt ?? null,
    ackMethod: appraisal.ackMethod ?? null,
    employeeComments: appraisal.employeeComments ?? null,
  }));
}

/** The employee's reviewed appraisals, newest period first. */
export async function listMyAppraisals(
  user: SelfServiceUser | null | undefined
): Promise<MyAppraisal[]> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return [];
  const appraisals = (await Appraisals.find(
    { personId: person._id, status: { $in: VISIBLE_APPRAISAL_STATUSES } },
    { sort: { periodTo: -1, periodFrom: -1 } }
  ).fetchAsync()) as unknown as AppraisalDoc[];
  return toMyAppraisals(appraisals);
}

async function findMyAppraisal(personId: string, _id: string) {
  return (await Appraisals.findOneAsync({
    _id: { $eq: _id },
    personId,
    status: { $in: VISIBLE_APPRAISAL_STATUSES },
  })) as unknown as AppraisalDoc | undefined;
}

/** One of the employee's reviewed appraisals, or null. */
export async function getMyAppraisal(
  user: SelfServiceUser | null | undefined,
  _id: string
): Promise<MyAppraisal | null> {
  const person = await getCurrentEmployeePerson(user);
  if (!person) return null;
  const appraisal = await findMyAppraisal(person._id, _id);
  if (!appraisal) return null;
  const [mapped] = await toMyAppraisals([appraisal]);
  return mapped;
}

/** The employee acknowledges a reviewed appraisal, with their own comments if any. */
export async function acknowledgeMyAppraisal(
  user: SelfServiceUser | null | undefined,
  _id: string,
  employeeComments?: string | null
): Promise<MyAppraisal | null> {
  const { person, actingUser } = await requireCurrentEmployee(user);
  const appraisal = await findMyAppraisal(person._id, _id);
  if (!appraisal) throw hrError('NOT_FOUND', 'Appraisal not found.');
  if (appraisal.status !== AppraisalStatus.REVIEWED) {
    throw hrError('CONFLICT', 'This appraisal has already been acknowledged.');
  }
  await recordAppraisalAcknowledgement(
    _id,
    new Date(),
    employeeComments,
    actingUser,
    AcknowledgementMethod.SELF
  );
  return getMyAppraisal(user, _id);
}
