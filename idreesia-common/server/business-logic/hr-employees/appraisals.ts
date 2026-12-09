import { endOfDay, startOfDay } from 'date-fns';
import { Random } from 'meteor/random';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  APPRAISAL_RATING_MAX,
  APPRAISAL_RATING_MIN,
  APPRAISAL_TYPES,
  AcknowledgementMethod,
  type AcknowledgementMethodValue,
  AppraisalStatus,
  AppraisalType,
  DEFAULT_APPRAISAL_RATING_LABELS,
} from 'meteor/idreesia-common/constants/hr/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Appraisals,
  AppraisalTemplates,
  TrainingCourses,
  type AppraisalDocument,
  type AppraisalRating,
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
import { CURRENT_EMPLOYEE_SELECTOR } from './employee-competences';

/*
 * Appraisals: rating an employee against their template's criteria, 1 to 5.
 *
 * HR drafts it (ratings, strengths, what to improve, recommended courses)
 * and submits it; the overall rating is the weighted average. A reviewer
 * reviews it, or returns it to draft. HR records that the employee saw it
 * (and what they said), then the reviewer closes it. Anything before closed
 * can be cancelled.
 *
 * A probation appraisal informs confirming the employee; it never blocks it.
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
// Templates
// ---------------------------------------------------------------------------

export interface AppraisalTemplateValues {
  name: string;
  type: string;
  ratingLabels?: (string | null)[] | null;
  criteria: {
    _id?: string | null;
    title: string;
    description?: string | null;
    weight?: number | null;
  }[];
  isActive: boolean;
}

function cleanTemplate(values: AppraisalTemplateValues) {
  if (!(APPRAISAL_TYPES as string[]).includes(values.type)) {
    throw hrError('BAD_USER_INPUT', 'Please choose the type of appraisal.');
  }
  const labels = values.ratingLabels?.length ? values.ratingLabels : DEFAULT_APPRAISAL_RATING_LABELS;
  if (labels.length !== APPRAISAL_RATING_MAX) {
    throw hrError('BAD_USER_INPUT', `Give a label for each rating from 1 to ${APPRAISAL_RATING_MAX}.`);
  }
  const ratingLabels = labels.map(label => requireText(label, 'Each rating label', 60));
  const criteria = (values.criteria ?? []).map(criterion => {
    let weight: number | null = null;
    if (criterion.weight != null) {
      weight = Number(criterion.weight);
      if (!Number.isFinite(weight) || weight <= 0 || weight > 100) {
        throw hrError('BAD_USER_INPUT', 'A weight must be more than 0 and at most 100.');
      }
    }
    const description = cleanText(criterion.description);
    return {
      _id: cleanText(criterion._id) ?? Random.id(),
      title: requireText(criterion.title, 'Each criterion'),
      ...(description ? { description } : {}),
      ...(weight != null ? { weight } : {}),
    };
  });
  if (!criteria.length) throw hrError('BAD_USER_INPUT', 'Add at least one criterion.');
  return {
    name: requireText(values.name, 'Name'),
    type: values.type,
    ratingLabels,
    criteria,
    isActive: !!values.isActive,
  };
}

export async function createAppraisalTemplate(values: AppraisalTemplateValues, user: ActingUser) {
  const doc = cleanTemplate(values);
  return runInTransaction(async () => {
    const date = new Date();
    const _id = await AppraisalTemplates.insertAsync({
      ...doc,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_APPRAISAL_TEMPLATE, _id, OperationType.CREATE, user, doc);
    return AppraisalTemplates.findOneAsync(_id);
  });
}

/** Changes a template. Appraisals already created keep their own copy. */
export async function updateAppraisalTemplate(
  _id: string,
  values: AppraisalTemplateValues,
  user: ActingUser
) {
  const doc = cleanTemplate(values);
  return runInTransaction(async () => {
    if (!(await AppraisalTemplates.findOneAsync(_id))) {
      throw hrError('NOT_FOUND', 'That template was not found.');
    }
    await AppraisalTemplates.updateAsync(_id, {
      $set: { ...doc, updatedAt: new Date(), updatedBy: user._id },
    });
    await audit(EntityType.HR_APPRAISAL_TEMPLATE, _id, OperationType.UPDATE, user, doc);
    return AppraisalTemplates.findOneAsync(_id);
  });
}

const PROBATION_REVIEW_CRITERIA = [
  { title: 'Quality of work', description: 'Accuracy, thoroughness and care in assigned tasks.' },
  { title: 'Job knowledge', description: 'Understands the duties of the job and how to do them.' },
  { title: 'Attendance and punctuality', description: 'Comes on time and follows the roster.' },
  { title: 'Conduct and teamwork', description: 'Follows the code of conduct and works well with others.' },
  { title: 'Initiative and learning', description: 'Takes ownership and picks up new skills.' },
];

/**
 * Adds an inactive "Probation review" template for HR to edit, unless one
 * by that name exists. Run once, by a migration.
 */
export async function seedProbationReviewTemplate() {
  const name = 'Probation review';
  if (await AppraisalTemplates.findOneAsync({ name })) return null;
  const date = new Date();
  return AppraisalTemplates.insertAsync({
    name,
    type: AppraisalType.PROBATION,
    ratingLabels: [...DEFAULT_APPRAISAL_RATING_LABELS],
    criteria: PROBATION_REVIEW_CRITERIA.map(criterion => ({ _id: Random.id(), ...criterion })),
    isActive: false,
    createdAt: date,
    updatedAt: date,
  });
}

export async function countAppraisalTemplateUses(templateId: string) {
  return Appraisals.find({ templateId }).countAsync();
}

/** Removes an unused template; a used one can only be deactivated. */
export async function removeAppraisalTemplate(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    if ((await countAppraisalTemplateUses(_id)) > 0) {
      throw hrError('CONFLICT', 'Appraisals use this template. Mark it inactive instead.');
    }
    const removed = await AppraisalTemplates.removeAsync(_id);
    if (removed) await audit(EntityType.HR_APPRAISAL_TEMPLATE, _id, OperationType.DELETE, user, {});
    return removed;
  });
}

// ---------------------------------------------------------------------------
// Appraisals
// ---------------------------------------------------------------------------

/** The weighted average of the given ratings, to two decimals. */
export function computeOverallRating(ratings: Pick<AppraisalRating, 'rating' | 'weight'>[]) {
  let total = 0;
  let weights = 0;
  ratings.forEach(item => {
    if (item.rating == null) return;
    const weight = item.weight ?? 1;
    total += item.rating * weight;
    weights += weight;
  });
  if (!weights) return null;
  return Math.round((total / weights) * 100) / 100;
}

async function requireAppraisal(_id: string) {
  const appraisal = await Appraisals.findOneAsync(_id);
  if (!appraisal) throw hrError('NOT_FOUND', 'That appraisal was not found.');
  return appraisal;
}

function cleanPeriod(periodFrom: DateInput, periodTo: DateInput) {
  const from = requireHrDate(periodFrom, 'start of the period');
  const to = requireHrDate(periodTo, 'end of the period');
  if (to < from) throw hrError('BAD_USER_INPUT', 'The period can not end before it starts.');
  return { periodFrom: from, periodTo: to };
}

async function cleanReviewer(reviewerPersonId: string | null | undefined) {
  const id = cleanText(reviewerPersonId) ?? null;
  if (id && !(await People.findOneAsync(id, { fields: { _id: 1 } }))) {
    throw hrError('NOT_FOUND', 'The reviewer was not found.');
  }
  return id;
}

export interface NewAppraisalValues {
  personId: string;
  templateId: string;
  periodFrom: DateInput;
  periodTo: DateInput;
  reviewerPersonId?: string | null;
}

/** Starts a draft appraisal from a template, for a current employee. */
export async function createAppraisal(values: NewAppraisalValues, user: ActingUser) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync({ _id: values.personId, ...CURRENT_EMPLOYEE_SELECTOR });
    if (!person) throw hrError('BAD_USER_INPUT', 'Only current employees can be appraised.');
    const template = await AppraisalTemplates.findOneAsync(values.templateId);
    if (!template) throw hrError('NOT_FOUND', 'That template was not found.');
    if (!template.isActive) throw hrError('BAD_USER_INPUT', `${template.name} is inactive.`);
    const period = cleanPeriod(values.periodFrom, values.periodTo);
    const reviewerPersonId =
      (await cleanReviewer(values.reviewerPersonId)) ??
      person.employeeData?.reportsToPersonId ??
      null;
    const date = new Date();
    const _id = await Appraisals.insertAsync({
      personId: values.personId,
      templateId: template._id,
      templateName: template.name,
      type: template.type,
      ...period,
      ...(reviewerPersonId ? { reviewerPersonId } : {}),
      ratingLabels: template.ratingLabels,
      ratings: template.criteria.map(criterion => ({
        criterionId: criterion._id,
        title: criterion.title,
        ...(criterion.description ? { description: criterion.description } : {}),
        ...(criterion.weight != null ? { weight: criterion.weight } : {}),
      })),
      status: AppraisalStatus.DRAFT,
      version: 1,
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await audit(EntityType.HR_APPRAISAL, _id, OperationType.CREATE, user, {
      personId: values.personId,
      templateId: template._id,
      ...period,
    });
    return Appraisals.findOneAsync(_id);
  });
}

export interface AppraisalDraftValues {
  periodFrom: DateInput;
  periodTo: DateInput;
  reviewerPersonId?: string | null;
  ratings?: { criterionId: string; rating?: number | null; comments?: string | null }[] | null;
  strengths?: string | null;
  improvements?: string | null;
  recommendedCourseIds?: string[] | null;
}

/** Saves a draft's ratings and notes. */
export async function updateAppraisal(
  _id: string,
  version: number,
  values: AppraisalDraftValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    if (appraisal.status !== AppraisalStatus.DRAFT) {
      throw hrError('CONFLICT', 'Only a draft appraisal can be changed.');
    }
    const period = cleanPeriod(values.periodFrom, values.periodTo);
    const reviewerPersonId = await cleanReviewer(values.reviewerPersonId);
    const given = new Map((values.ratings ?? []).map(item => [item.criterionId, item]));
    const ratings = appraisal.ratings.map(item => {
      const entry = given.get(item.criterionId);
      if (!entry) return item;
      let rating: number | null = null;
      if (entry.rating != null) {
        rating = Number(entry.rating);
        if (!Number.isInteger(rating) || rating < APPRAISAL_RATING_MIN || rating > APPRAISAL_RATING_MAX) {
          throw hrError(
            'BAD_USER_INPUT',
            `Ratings are from ${APPRAISAL_RATING_MIN} to ${APPRAISAL_RATING_MAX}.`
          );
        }
      }
      const comments = cleanText(entry.comments);
      return {
        criterionId: item.criterionId,
        title: item.title,
        ...(item.description ? { description: item.description } : {}),
        ...(item.weight != null ? { weight: item.weight } : {}),
        ...(rating != null ? { rating } : {}),
        ...(comments ? { comments } : {}),
      };
    });
    const courseIds = [...new Set((values.recommendedCourseIds ?? []).filter(Boolean))];
    if ((await TrainingCourses.find({ _id: { $in: courseIds } }).countAsync()) !== courseIds.length) {
      throw hrError('NOT_FOUND', 'One of the courses was not found.');
    }
    const strengths = cleanText(values.strengths);
    const improvements = cleanText(values.improvements);
    const unset: Record<string, ''> = {};
    if (!reviewerPersonId) unset.reviewerPersonId = '';
    if (!strengths) unset.strengths = '';
    if (!improvements) unset.improvements = '';
    const changed = await Appraisals.updateAsync(
      { _id: { $eq: _id }, version: { $eq: version }, status: AppraisalStatus.DRAFT },
      {
        $set: {
          ...period,
          ...(reviewerPersonId ? { reviewerPersonId } : {}),
          ratings,
          ...(strengths ? { strengths } : {}),
          ...(improvements ? { improvements } : {}),
          recommendedCourseIds: courseIds,
          updatedAt: new Date(),
          updatedBy: user._id,
        },
        ...(Object.keys(unset).length ? { $unset: unset } : {}),
        $inc: { version: 1 },
      }
    );
    if (!changed) {
      throw hrError('CONFLICT', 'This appraisal was changed by someone else. Reload and try again.');
    }
    await audit(EntityType.HR_APPRAISAL, _id, OperationType.UPDATE, user, {
      ...period,
      ratings: ratings.map(item => ({ title: item.title, rating: item.rating ?? null })),
      recommendedCourseIds: courseIds,
    });
    return Appraisals.findOneAsync(_id);
  });
}

const label = 'This appraisal';

async function move(
  appraisal: AppraisalDocument,
  from: string[],
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown>
) {
  await moveStatus(Appraisals as never, appraisal._id, from, fields, user, label);
  await audit(EntityType.HR_APPRAISAL, appraisal._id, OperationType.UPDATE, user, auditValues);
  return Appraisals.findOneAsync(appraisal._id);
}

/** Sends a draft for review. Every criterion must be rated. */
export async function submitAppraisal(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    const unrated = appraisal.ratings.filter(item => item.rating == null);
    if (unrated.length) {
      throw hrError('BAD_USER_INPUT', `Rate every criterion first: ${unrated.map(item => item.title).join(', ')}.`);
    }
    const overallRating = computeOverallRating(appraisal.ratings);
    return move(
      appraisal,
      [AppraisalStatus.DRAFT],
      { status: AppraisalStatus.SUBMITTED, overallRating, submittedAt: new Date(), submittedBy: user._id },
      user,
      { status: AppraisalStatus.SUBMITTED, overallRating }
    );
  });
}

/** Sends a submitted appraisal back to draft, saying what needs changing. */
export async function returnAppraisal(_id: string, returnReason: string | null | undefined, user: ActingUser) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    const reason = requireText(returnReason, 'The reason');
    return move(
      appraisal,
      [AppraisalStatus.SUBMITTED],
      {
        status: AppraisalStatus.DRAFT,
        returnedAt: new Date(),
        returnedBy: user._id,
        returnReason: reason,
      },
      user,
      { status: AppraisalStatus.DRAFT, returnReason: reason }
    );
  });
}

export async function reviewAppraisal(
  _id: string,
  reviewerComments: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    const comments = cleanText(reviewerComments);
    return move(
      appraisal,
      [AppraisalStatus.SUBMITTED],
      {
        status: AppraisalStatus.REVIEWED,
        reviewedAt: new Date(),
        reviewedBy: user._id,
        ...(comments ? { reviewerComments: comments } : {}),
      },
      user,
      { status: AppraisalStatus.REVIEWED, reviewerComments: comments ?? null }
    );
  });
}

/**
 * Records that the employee has seen the reviewed appraisal: by HR, or by the
 * employee themselves ('self', from the mobile app).
 */
export async function recordAppraisalAcknowledgement(
  _id: string,
  acknowledgedOn: DateInput,
  employeeComments: string | null | undefined,
  user: ActingUser,
  method: AcknowledgementMethodValue = AcknowledgementMethod.HR_RECORDED
) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    // A picked date is already the start of the user's day: keep it as sent.
    const date = parseHrDate(acknowledgedOn) ?? startOfDay(new Date());
    if (date > endOfDay(new Date())) {
      throw hrError('BAD_USER_INPUT', 'The date can not be in the future.');
    }
    const comments = cleanText(employeeComments);
    return move(
      appraisal,
      [AppraisalStatus.REVIEWED],
      {
        status: AppraisalStatus.ACKNOWLEDGED,
        acknowledgedAt: date,
        ackMethod: method,
        ackRecordedBy: user._id,
        ...(comments ? { employeeComments: comments } : {}),
      },
      user,
      { status: AppraisalStatus.ACKNOWLEDGED, acknowledgedAt: date, employeeComments: comments ?? null }
    );
  });
}

export async function closeAppraisal(_id: string, user: ActingUser) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    return move(
      appraisal,
      [AppraisalStatus.ACKNOWLEDGED],
      { status: AppraisalStatus.CLOSED, closedAt: new Date(), closedBy: user._id },
      user,
      { status: AppraisalStatus.CLOSED }
    );
  });
}

export async function cancelAppraisal(
  _id: string,
  cancellationReason: string | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const appraisal = await requireAppraisal(_id);
    const reason = cleanText(cancellationReason);
    return move(
      appraisal,
      [
        AppraisalStatus.DRAFT,
        AppraisalStatus.SUBMITTED,
        AppraisalStatus.REVIEWED,
        AppraisalStatus.ACKNOWLEDGED,
      ],
      {
        status: AppraisalStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        ...(reason ? { cancellationReason: reason } : {}),
      },
      user,
      { status: AppraisalStatus.CANCELLED, cancellationReason: reason ?? null }
    );
  });
}

export interface AppraisalFilter {
  statuses?: string[] | null;
  type?: string | null;
  personId?: string | null;
  jobId?: string | null;
  /** Appraisals whose period ends in this range. */
  fromDate?: DateInput;
  toDate?: DateInput;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

export async function searchAppraisals(filter: AppraisalFilter = {}) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.type) selector.type = filter.type;
  if (filter.personId) selector.personId = filter.personId;
  if (filter.jobId) {
    const people = await People.find(
      { 'employeeData.jobId': filter.jobId },
      { fields: { _id: 1 } }
    ).fetchAsync();
    selector.personId = filter.personId
      ? { $in: people.map(person => person._id).filter(id => id === filter.personId) }
      : { $in: people.map(person => person._id) };
  }
  const fromDate = parseHrDate(filter.fromDate);
  const toDate = parseHrDate(filter.toDate);
  if (fromDate || toDate) {
    selector.periodTo = {
      ...(fromDate ? { $gte: startOfDay(fromDate) } : {}),
      ...(toDate ? { $lte: endOfDay(toDate) } : {}),
    };
  }
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Appraisals.find(selector, {
      sort: { periodTo: -1, createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Appraisals.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

// ---------------------------------------------------------------------------
// Probation
// ---------------------------------------------------------------------------

/**
 * The latest probation appraisal of the employee's current employment
 * (period ending on or after they started), unless cancelled.
 */
export async function getProbationAppraisal(personId: string) {
  const person = await People.findOneAsync(personId, { fields: { employeeData: 1 } });
  const startDate = person?.employeeData?.employmentStartDate;
  return Appraisals.findOneAsync(
    {
      personId,
      type: AppraisalType.PROBATION,
      status: { $ne: AppraisalStatus.CANCELLED },
      ...(startDate ? { periodTo: { $gte: startDate } } : {}),
    },
    { sort: { periodTo: -1, createdAt: -1 } }
  );
}

/** Of these people, the ones with no probation appraisal for their current employment. */
export async function filterWithoutProbationAppraisal(personIds: string[]) {
  if (!personIds.length) return [];
  const people = await People.find(
    { _id: { $in: personIds } },
    { fields: { _id: 1, employeeData: 1 } }
  ).fetchAsync();
  const appraisals = await Appraisals.find(
    {
      personId: { $in: personIds },
      type: AppraisalType.PROBATION,
      status: { $ne: AppraisalStatus.CANCELLED },
    },
    { fields: { personId: 1, periodTo: 1 } }
  ).fetchAsync();
  return people
    .filter(person => {
      const startDate = person.employeeData?.employmentStartDate;
      return !appraisals.some(
        appraisal =>
          appraisal.personId === person._id && (!startDate || appraisal.periodTo >= startDate)
      );
    })
    .map(person => person._id as string);
}
