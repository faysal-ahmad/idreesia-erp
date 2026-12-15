import { startOfDay } from 'date-fns';

import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  SECURITY_RISK_RATINGS,
  SecurityRiskLevelRanges,
  SecurityRiskStatus as Status,
  type SecurityRiskLevelValue,
} from 'meteor/idreesia-common/constants/security/qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityEvents,
  SecurityIncidents,
  SecurityRisks as Risks,
  type SecurityRiskDocument as RiskDocument,
} from 'meteor/idreesia-common/server/collections/security';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { createAuditLog } from '../common/audit-logs';
import { securityError } from './errors';
import { visibleSecurityIncidentSelector, type SecurityIncidentAccess } from './incidents';
import {
  cleanText,
  parseSecurityDate,
  requireText,
  setAndUnset,
  type ActingUser,
  type DateInput,
} from './internal';
import { nextSecurityNumber } from './security-numbering';

/*
 * The risk register. A risk is rated for likelihood and impact (1 to 5
 * each; the score is their product) before its controls, and optionally
 * again after them (the residual rating). It is reviewed now and then, each
 * review setting the next review date, and stays active until it is closed
 * with a reason. A closed risk can be reopened.
 *
 * A risk with an event is part of that event's pre-event assessment. The
 * assessment can be copied from an earlier event, and after the event its
 * risks are set against the incidents that happened, which can each be
 * linked to the risk they are an occurrence of.
 */

const conflict = () =>
  securityError('CONFLICT', 'This risk was changed by someone else. Reload and try again.');

const audit = (
  _id: string,
  operationType: string,
  user: ActingUser,
  auditValues: Record<string, unknown>
) =>
  createAuditLog({
    entityId: _id,
    entityType: EntityType.SECURITY_RISK,
    operationType,
    operationBy: user._id,
    operationTime: new Date(),
    auditValues,
  });

async function requireRisk(_id: string) {
  const risk = await Risks.findOneAsync({ _id: { $eq: _id } });
  if (!risk) throw securityError('NOT_FOUND', 'That risk was not found.');
  return risk;
}

function assertActive(risk: RiskDocument) {
  if (risk.status !== Status.ACTIVE) {
    throw securityError('CONFLICT', `${risk.riskNo} is closed. Reopen it to change it.`);
  }
}

/** Writes fields of a risk only if nobody changed it since it was read. */
async function saveRisk(
  risk: RiskDocument,
  from: string[],
  update: { $set: Record<string, unknown>; $unset?: Record<string, ''>; $push?: Record<string, unknown> },
  user: ActingUser,
  auditValues: Record<string, unknown>
) {
  const changed = await Risks.updateAsync(
    { _id: { $eq: risk._id }, version: { $eq: risk.version }, status: { $in: from } },
    {
      $set: { ...update.$set, updatedAt: new Date(), updatedBy: user._id },
      ...(update.$unset && Object.keys(update.$unset).length ? { $unset: update.$unset } : {}),
      ...(update.$push ? { $push: update.$push } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw conflict();
  await audit(risk._id, OperationType.UPDATE, user, auditValues);
  return Risks.findOneAsync(risk._id);
}

/** The score of a likelihood × impact rating (1 to 25). */
export const securityRiskScore = (likelihood: number, impact: number) => likelihood * impact;

function requireRating(value: number | null | undefined, what: string): number {
  if (!(SECURITY_RISK_RATINGS as readonly number[]).includes(Number(value))) {
    throw securityError('BAD_USER_INPUT', `Please rate the ${what} from 1 to 5.`);
  }
  return Number(value);
}

function optionalRating(value: number | null | undefined, what: string): number | null {
  if (value === null || value === undefined) return null;
  return requireRating(value, what);
}

// ---------------------------------------------------------------------------
// Adding and changing risks
// ---------------------------------------------------------------------------

export interface SecurityRiskValues {
  title: string;
  description?: string | null;
  eventId?: string | null;
  areaId?: string | null;
  likelihood: number;
  impact: number;
  controls?: string[] | null;
  residualLikelihood?: number | null;
  residualImpact?: number | null;
  ownerPersonId?: string | null;
  reviewDate?: DateInput;
}

async function cleanRisk(values: SecurityRiskValues, existing?: RiskDocument) {
  const residualLikelihood = optionalRating(values.residualLikelihood, 'residual likelihood');
  const residualImpact = optionalRating(values.residualImpact, 'residual impact');
  if ((residualLikelihood === null) !== (residualImpact === null)) {
    throw securityError(
      'BAD_USER_INPUT',
      'Rate both the residual likelihood and impact, or neither.'
    );
  }
  const eventId = cleanText(values.eventId) ?? null;
  if (eventId && !(await SecurityEvents.findOneAsync({ _id: { $eq: eventId } }))) {
    throw securityError('NOT_FOUND', 'That event was not found.');
  }
  const areaId = cleanText(values.areaId) ?? null;
  if (areaId) {
    const area = await SecurityAreas.findOneAsync({ _id: { $eq: areaId } });
    // An inactive area can stay on the risks that already have it.
    if (!area || (!area.isActive && existing?.areaId !== areaId)) {
      throw securityError('NOT_FOUND', 'That area was not found.');
    }
  }
  const ownerPersonId = cleanText(values.ownerPersonId) ?? null;
  if (ownerPersonId && ownerPersonId !== existing?.ownerPersonId) {
    const person = await People.findOneAsync(
      { _id: { $eq: ownerPersonId }, deletedAt: { $exists: false } },
      { fields: { _id: 1 } }
    );
    if (!person) throw securityError('NOT_FOUND', 'The risk owner was not found.');
  }
  const reviewDate = parseSecurityDate(values.reviewDate);
  return {
    title: requireText(values.title, 'Title'),
    description: cleanText(values.description) ?? null,
    eventId,
    areaId,
    likelihood: requireRating(values.likelihood, 'likelihood'),
    impact: requireRating(values.impact, 'impact'),
    controls: (values.controls ?? []).map(control => cleanText(control)).filter(Boolean) as string[],
    residualLikelihood,
    residualImpact,
    ownerPersonId,
    reviewDate: reviewDate ? startOfDay(reviewDate) : null,
  };
}

async function insertRisk(clean: Awaited<ReturnType<typeof cleanRisk>>, user: ActingUser) {
  const date = new Date();
  const { $set } = setAndUnset(clean);
  const riskNo = await nextSecurityNumber('SEC-RSK', date);
  const _id = await Risks.insertAsync({
    ...($set as unknown as RiskDocument),
    controls: clean.controls,
    riskNo,
    reviews: [],
    status: Status.ACTIVE,
    version: 1,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
  await audit(_id, OperationType.CREATE, user, { riskNo, ...$set });
  return _id;
}

/** Adds a risk to the register (or to an event's pre-event assessment). */
export async function createSecurityRisk(values: SecurityRiskValues, user: ActingUser) {
  const clean = await cleanRisk(values);
  return runInTransaction(async () => {
    const _id = await insertRisk(clean, user);
    return Risks.findOneAsync(_id);
  });
}

/** Changes an active risk. */
export async function updateSecurityRisk(
  _id: string,
  version: number,
  values: SecurityRiskValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const risk = await requireRisk(_id);
    assertActive(risk);
    if (risk.version !== version) throw conflict();
    const clean = await cleanRisk(values, risk);
    const { $set, $unset } = setAndUnset(clean);
    return saveRisk(risk, [Status.ACTIVE], { $set: { ...$set, controls: clean.controls }, $unset }, user, $set);
  });
}

/** Records a review of an active risk, and sets (or clears) the next review date. */
export async function reviewSecurityRisk(
  _id: string,
  version: number,
  notes: string | null | undefined,
  nextReviewDate: DateInput,
  user: ActingUser
) {
  const next = parseSecurityDate(nextReviewDate);
  if (next && next < startOfDay(new Date())) {
    throw securityError('BAD_USER_INPUT', 'The next review date can not be in the past.');
  }
  return runInTransaction(async () => {
    const risk = await requireRisk(_id);
    assertActive(risk);
    if (risk.version !== version) throw conflict();
    const review = { at: new Date(), by: user._id, ...(cleanText(notes) ? { notes: cleanText(notes) } : {}) };
    return saveRisk(
      risk,
      [Status.ACTIVE],
      {
        $set: next ? { reviewDate: startOfDay(next) } : {},
        $unset: next ? {} : { reviewDate: '' },
        $push: { reviews: review },
      },
      user,
      { review: review.notes ?? '', reviewDate: next ? startOfDay(next) : null }
    );
  });
}

/** Closes a risk that no longer applies, with the reason. */
export async function closeSecurityRisk(
  _id: string,
  version: number,
  reason: string | null | undefined,
  user: ActingUser
) {
  const closureReason = cleanText(reason);
  if (!closureReason) throw securityError('BAD_USER_INPUT', 'Please say why the risk is closed.');
  return runInTransaction(async () => {
    const risk = await requireRisk(_id);
    assertActive(risk);
    if (risk.version !== version) throw conflict();
    return saveRisk(
      risk,
      [Status.ACTIVE],
      { $set: { status: Status.CLOSED, closureReason, closedAt: new Date(), closedBy: user._id } },
      user,
      { status: Status.CLOSED, closureReason }
    );
  });
}

/** Makes a closed risk active again. */
export async function reopenSecurityRisk(_id: string, version: number, user: ActingUser) {
  return runInTransaction(async () => {
    const risk = await requireRisk(_id);
    if (risk.status !== Status.CLOSED) {
      throw securityError('CONFLICT', `${risk.riskNo} is not closed.`);
    }
    if (risk.version !== version) throw conflict();
    return saveRisk(
      risk,
      [Status.CLOSED],
      {
        $set: { status: Status.ACTIVE },
        $unset: { closureReason: '', closedAt: '', closedBy: '' },
      },
      user,
      { status: Status.ACTIVE }
    );
  });
}

/**
 * Copies the active risks of one event into another's assessment, as new
 * active risks with their ratings, controls and owners but no reviews and no
 * review date. Returns how many were copied.
 */
export async function copySecurityEventRisks(
  fromEventId: string,
  toEventId: string,
  user: ActingUser
) {
  if (fromEventId === toEventId) {
    throw securityError('BAD_USER_INPUT', 'Pick a different event to copy from.');
  }
  const [from, to] = await Promise.all([
    SecurityEvents.findOneAsync({ _id: { $eq: fromEventId } }),
    SecurityEvents.findOneAsync({ _id: { $eq: toEventId } }),
  ]);
  if (!from || !to) throw securityError('NOT_FOUND', 'That event was not found.');
  const risks = await Risks.find(
    { eventId: { $eq: fromEventId }, status: Status.ACTIVE },
    { sort: { riskNo: 1 } }
  ).fetchAsync();
  if (!risks.length) {
    throw securityError('BAD_USER_INPUT', 'That event has no active risks to copy.');
  }
  return runInTransaction(async () => {
    for (const risk of risks) {
      await insertRisk(
        {
          title: risk.title,
          description: risk.description ?? null,
          eventId: toEventId,
          areaId: risk.areaId ?? null,
          likelihood: risk.likelihood,
          impact: risk.impact,
          controls: risk.controls ?? [],
          residualLikelihood: risk.residualLikelihood ?? null,
          residualImpact: risk.residualImpact ?? null,
          ownerPersonId: risk.ownerPersonId ?? null,
          reviewDate: null,
        },
        user
      );
    }
    return risks.length;
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getSecurityRisk(_id: string) {
  return Risks.findOneAsync({ _id: { $eq: _id } });
}

export interface SecurityRiskFilter {
  statuses?: string[] | null;
  /** The (inherent) score falls in this level. */
  level?: string | null;
  eventId?: string | null;
  areaId?: string | null;
  /** Only active risks whose review date has passed. */
  reviewOverdue?: boolean | null;
  /** The risk number or title contains this. */
  text?: string | null;
  pageIndex?: number | string | null;
  pageSize?: number | string | null;
}

function riskSelector(filter: SecurityRiskFilter) {
  const selector: Record<string, unknown> = {};
  if (filter.statuses?.length) selector.status = { $in: filter.statuses };
  if (filter.eventId) selector.eventId = { $eq: filter.eventId };
  if (filter.areaId) selector.areaId = { $eq: filter.areaId };
  const range = filter.level ? SecurityRiskLevelRanges[filter.level as SecurityRiskLevelValue] : null;
  if (filter.level && !range) throw securityError('BAD_USER_INPUT', 'That is not a risk level.');
  if (range) {
    const score = { $multiply: ['$likelihood', '$impact'] };
    selector.$expr = { $and: [{ $gte: [score, range[0]] }, { $lte: [score, range[1]] }] };
  }
  if (filter.reviewOverdue) {
    selector.status = Status.ACTIVE;
    selector.reviewDate = { $lt: startOfDay(new Date()) };
  }
  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    selector.$or = [{ riskNo: pattern }, { title: pattern }];
  }
  return selector;
}

export async function searchSecurityRisks(filter: SecurityRiskFilter) {
  const selector = riskSelector(filter);
  const pageIndex = Math.max(0, Number(filter.pageIndex ?? 0) || 0);
  const pageSize = Math.min(200, Math.max(1, Number(filter.pageSize ?? 20) || 20));
  const [data, totalResults] = await Promise.all([
    Risks.find(selector, {
      sort: { createdAt: -1 },
      skip: pageIndex * pageSize,
      limit: pageSize,
    }).fetchAsync(),
    Risks.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/**
 * Active risks to link an incident to: those of the incident's event and the
 * general ones (no event), optionally narrowed by text.
 */
export async function securityRiskOptions(eventId?: string | null, text?: string | null) {
  const selector: Record<string, unknown> = {
    status: Status.ACTIVE,
    $and: [{ $or: [{ eventId: { $exists: false } }, ...(eventId ? [{ eventId: { $eq: eventId } }] : [])] }],
  };
  const search = cleanText(text);
  if (search) {
    const pattern = { $regex: escapeRegExp(search), $options: 'i' };
    (selector.$and as unknown[]).push({ $or: [{ riskNo: pattern }, { title: pattern }] });
  }
  return Risks.find(selector, { sort: { riskNo: 1 }, limit: 100 }).fetchAsync();
}

/** The incidents linked to a risk that the user may see, latest first. */
export async function securityRiskIncidents(riskId: string, access: SecurityIncidentAccess) {
  return SecurityIncidents.find(
    { riskId: { $eq: riskId }, ...visibleSecurityIncidentSelector(access) },
    { sort: { occurredAt: -1 }, limit: 200 }
  ).fetchAsync();
}

/**
 * An event's pre-event assessment set against what happened: each of its
 * risks with the number of the event's incidents linked to it, and the
 * event's incidents that no risk foresaw. Restricted incidents count only
 * for users who may see them.
 */
export async function getSecurityEventRiskAssessment(
  eventId: string,
  access: SecurityIncidentAccess
) {
  const event = await SecurityEvents.findOneAsync({ _id: { $eq: eventId } });
  if (!event) throw securityError('NOT_FOUND', 'That event was not found.');
  const [risks, incidents] = await Promise.all([
    Risks.find({ eventId: { $eq: eventId } }, { sort: { riskNo: 1 } }).fetchAsync(),
    SecurityIncidents.find(
      { eventId: { $eq: eventId }, ...visibleSecurityIncidentSelector(access) },
      { fields: { _id: 1, riskId: 1 } }
    ).fetchAsync(),
  ]);
  const counts = new Map<string, number>();
  incidents.forEach(({ riskId }) => {
    if (riskId) counts.set(riskId, (counts.get(riskId) ?? 0) + 1);
  });
  const eventRiskIds = new Set(risks.map(risk => risk._id));
  const linkedToEventRisks = incidents.filter(item => item.riskId && eventRiskIds.has(item.riskId)).length;
  const unforeseen = incidents.filter(item => !item.riskId).length;
  return {
    eventId,
    risks: risks.map(risk => ({ risk, incidentCount: counts.get(risk._id) ?? 0 })),
    totalIncidents: incidents.length,
    linkedToEventRisks,
    linkedToOtherRisks: incidents.length - linkedToEventRisks - unforeseen,
    unforeseenIncidents: unforeseen,
  };
}

/** Review dates on or before this day count as due, for the risks list. */
export const securityRiskReviewDue = (risk: Pick<RiskDocument, 'status' | 'reviewDate'>, today = new Date()) =>
  risk.status === Status.ACTIVE && !!risk.reviewDate && risk.reviewDate < startOfDay(today);

/** The indexes the register and its filters rely on. */
export async function ensureSecurityRiskIndexes() {
  const raw = Risks.rawCollection();
  await raw.createIndex({ riskNo: 1 }, { unique: true });
  await raw.createIndex({ createdAt: -1 });
  await raw.createIndex({ status: 1, reviewDate: 1 });
  await raw.createIndex({ eventId: 1, riskNo: 1 });
  await raw.createIndex({ areaId: 1 });
}
