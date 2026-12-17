import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  OPEN_VISIT_ACTION_ITEM_STATUSES,
  VisitLocationStatus,
  VisitPhase,
  VisitStatus,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  MehfilCoordinationVisitActionItems as ActionItems,
  MehfilCoordinationVisitLocations as VisitLocations,
  MehfilCoordinationVisits as Visits,
  type VisitDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';

import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { requireTeamMembers } from './team-internal';
import { mehfilCoordinationError } from './errors';
import { cleanText, requireText, type ActingUser } from './internal';
import {
  auditVisitChange,
  cleanLongText,
  createdStamps,
  locationWithDescendants,
  pageOf,
  requireCalendarDate,
  requirePlannedVisit,
  requireVisit,
  requireVisitKarkuns,
  updatedStamps,
  visitChangedConflict,
  visitFieldsUpdate,
  visitPhaseOf,
} from './visit-internal';

/*
 * Visits: trips of the mehfil coordination team to one or more cities and
 * mehfils (visit-locations.ts), with the action items agreed there
 * (visit-action-items.ts).
 *
 * planned → completed (once started, every location visited or skipped) or
 * cancelled. Both can be reopened.
 */

const ENTITY = EntityType.MEHFIL_COORDINATION_VISIT;

export interface VisitValues {
  title: string;
  purpose?: string | null;
  startDate: string;
  endDate: string;
  travelArrangements?: string | null;
  travellers?: { personId: string; isLead?: boolean | null }[] | null;
}

async function cleanVisit(values: VisitValues, existing?: VisitDocument) {
  const startDate = requireCalendarDate(values.startDate, 'start date');
  const endDate = requireCalendarDate(values.endDate, 'end date');
  if (endDate < startDate) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'The visit can not end before it starts.');
  }
  const travellers = (values.travellers ?? []).map(({ personId, isLead }) => ({
    personId,
    isLead: !!isLead,
  }));
  const personIds = travellers.map(({ personId }) => personId);
  if (new Set(personIds).size !== personIds.length) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'A traveller is listed twice.');
  }
  const existingIds = existing?.travellers.map(({ personId }) => personId);
  await requireVisitKarkuns(personIds, existingIds);
  await requireTeamMembers(personIds, existingIds);
  return {
    title: requireText(values.title, 'Title'),
    purpose: cleanLongText(values.purpose, 'The purpose'),
    startDate,
    endDate,
    travelArrangements: cleanLongText(values.travelArrangements, 'The travel arrangements text'),
    travellers,
  };
}

export async function createVisit(values: VisitValues, user: ActingUser) {
  return runInTransaction(async () => {
    const { $set } = visitFieldsUpdate(await cleanVisit(values));
    const visitId = await Visits.insertAsync({
      ...($set as unknown as VisitDocument),
      status: VisitStatus.PLANNED,
      version: 1,
      ...createdStamps(user),
    });
    await auditVisitChange(ENTITY, visitId, OperationType.CREATE, user, $set);
    return Visits.findOneAsync(visitId);
  });
}

/** Writes a visit's fields, unless someone changed it since it was read. */
async function saveVisit(
  visit: VisitDocument,
  fields: Record<string, unknown>,
  user: ActingUser
) {
  const { $set, $unset } = visitFieldsUpdate(fields);
  const changed = await Visits.updateAsync(
    { _id: { $eq: visit._id }, version: { $eq: visit.version } },
    {
      $set: { ...$set, ...updatedStamps(user) },
      ...($unset ? { $unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw visitChangedConflict('This visit');
  await auditVisitChange(ENTITY, visit._id, OperationType.UPDATE, user, fields);
  return Visits.findOneAsync(visit._id);
}

/** Changes a planned visit. `version` is the one the user was editing. */
export async function updateVisit(
  visitId: string,
  version: number,
  values: VisitValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const visit = await requirePlannedVisit(visitId);
    if (visit.version !== version) throw visitChangedConflict('This visit');
    const clean = await cleanVisit(values, visit);
    const outside = await VisitLocations.find({
      visitId: { $eq: visitId },
      $or: [{ visitDate: { $lt: clean.startDate } }, { visitDate: { $gt: clean.endDate } }],
    }).countAsync();
    if (outside) {
      throw mehfilCoordinationError(
        'CONFLICT',
        `${outside} location${outside === 1 ? ' is' : 's are'} planned outside these dates. Change ${outside === 1 ? 'its date' : 'their dates'} first.`
      );
    }
    return saveVisit(visit, clean, user);
  });
}

export async function completeVisit(visitId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const visit = await requirePlannedVisit(visitId);
    if (visit.startDate > todayInKarachi()) {
      throw mehfilCoordinationError('CONFLICT', 'This visit has not started yet.');
    }
    const open = await VisitLocations.find({
      visitId: { $eq: visitId },
      status: VisitLocationStatus.PLANNED,
    }).countAsync();
    if (open) {
      throw mehfilCoordinationError(
        'CONFLICT',
        `Mark every location visited or skipped first (${open} left).`
      );
    }
    return saveVisit(
      visit,
      { status: VisitStatus.COMPLETED, completedAt: new Date(), completedBy: user._id },
      user
    );
  });
}

/** Cancels a planned visit. Its action items must be settled, as they can't change afterwards. */
export async function cancelVisit(
  visitId: string,
  reason: string | null | undefined,
  user: ActingUser
) {
  const cancellationReason = cleanLongText(reason, 'The reason');
  if (!cancellationReason) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'Please say why the visit is cancelled.');
  }
  return runInTransaction(async () => {
    const visit = await requirePlannedVisit(visitId);
    const open = await ActionItems.find({
      visitId: { $eq: visitId },
      status: { $in: OPEN_VISIT_ACTION_ITEM_STATUSES },
    }).countAsync();
    if (open) {
      throw mehfilCoordinationError(
        'CONFLICT',
        `Finish or cancel the visit's open action items first (${open} left).`
      );
    }
    return saveVisit(
      visit,
      {
        status: VisitStatus.CANCELLED,
        cancelledAt: new Date(),
        cancelledBy: user._id,
        cancellationReason,
      },
      user
    );
  });
}

/** Makes a completed or cancelled visit planned again. */
export async function reopenVisit(visitId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const visit = await requireVisit(visitId);
    if (visit.status === VisitStatus.PLANNED) {
      throw mehfilCoordinationError('CONFLICT', 'This visit is already open.');
    }
    return saveVisit(
      visit,
      {
        status: VisitStatus.PLANNED,
        completedAt: null,
        completedBy: null,
        cancelledAt: null,
        cancelledBy: null,
        cancellationReason: null,
      },
      user
    );
  });
}

/** Deletes a visit nothing was recorded on, with its locations. */
export async function deleteVisit(visitId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const visit = await requireVisit(visitId);
    if (visit.status === VisitStatus.COMPLETED) {
      throw mehfilCoordinationError('CONFLICT', 'A completed visit can not be deleted.');
    }
    const withNotes = await VisitLocations.find({
      visitId: { $eq: visitId },
      notes: { $exists: true },
    }).countAsync();
    const withItems = await ActionItems.find({ visitId: { $eq: visitId } }).countAsync();
    if (withNotes || withItems) {
      throw mehfilCoordinationError(
        'CONFLICT',
        'This visit has notes or action items. Cancel it instead.'
      );
    }
    await VisitLocations.removeAsync({ visitId: { $eq: visitId } });
    await Visits.removeAsync({ _id: { $eq: visitId } });
    await auditVisitChange(ENTITY, visitId, OperationType.DELETE, user, { title: visit.title });
    return true;
  });
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export interface VisitFilter {
  /** The title or purpose contains this. */
  text?: string | null;
  /** Visit phases (upcoming, in-progress, ...); none means every visit. */
  phases?: string[] | null;
  /** Visits to this location or, for a city, any of its mehfils. */
  locationId?: string | null;
  travellerId?: string | null;
  /** Visits with a day in this range (calendar dates). */
  dateFrom?: string | null;
  dateTo?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

function phaseSelector(phase: string, today: string): Record<string, unknown> {
  const status = VisitStatus.PLANNED;
  switch (phase) {
    case VisitPhase.UPCOMING:
      return { status, startDate: { $gt: today } };
    case VisitPhase.IN_PROGRESS:
      return { status, startDate: { $lte: today }, endDate: { $gte: today } };
    case VisitPhase.TO_BE_COMPLETED:
      return { status, endDate: { $lt: today } };
    case VisitPhase.COMPLETED:
      return { status: VisitStatus.COMPLETED };
    case VisitPhase.CANCELLED:
      return { status: VisitStatus.CANCELLED };
    default:
      throw mehfilCoordinationError('BAD_USER_INPUT', 'That is not a visit status.');
  }
}

/**
 * A page of visits: the soonest first when only planned ones are asked for,
 * otherwise the latest first.
 */
export async function searchVisits(filter: VisitFilter = {}) {
  const and: Record<string, unknown>[] = [];
  const today = todayInKarachi();
  const phases = filter.phases ?? [];
  if (phases.length) and.push({ $or: phases.map(phase => phaseSelector(phase, today)) });

  const text = cleanText(filter.text);
  if (text) {
    const pattern = { $regex: escapeRegExp(text), $options: 'i' };
    and.push({ $or: [{ title: pattern }, { purpose: pattern }] });
  }
  if (filter.travellerId) and.push({ 'travellers.personId': { $eq: filter.travellerId } });
  if (filter.dateFrom) {
    and.push({ endDate: { $gte: requireCalendarDate(filter.dateFrom, 'first date') } });
  }
  if (filter.dateTo) {
    and.push({ startDate: { $lte: requireCalendarDate(filter.dateTo, 'last date') } });
  }
  if (filter.locationId) {
    const locationIds = await locationWithDescendants(filter.locationId);
    const stops = await VisitLocations.find(
      { locationId: { $in: locationIds } },
      { fields: { visitId: 1 } }
    ).fetchAsync();
    and.push({ _id: { $in: [...new Set(stops.map(stop => stop.visitId))] } });
  }

  const selector = and.length ? { $and: and } : {};
  const finished: string[] = [VisitPhase.COMPLETED, VisitPhase.CANCELLED];
  const onlyPlanned = phases.length > 0 && !phases.some(phase => finished.includes(phase));
  const direction = onlyPlanned ? 1 : -1;
  const [data, totalResults] = await Promise.all([
    Visits.find(selector, {
      sort: { startDate: direction, createdAt: direction },
      ...pageOf(filter),
    }).fetchAsync(),
    Visits.find(selector).countAsync(),
  ]);
  return { data, totalResults };
}

/** Every visit with a day in the range (calendar dates, both included), for the calendar. */
export async function listVisitsInRange(dateFrom: string, dateTo: string) {
  const from = requireCalendarDate(dateFrom, 'first date');
  const to = requireCalendarDate(dateTo, 'last date');
  return Visits.find(
    { startDate: { $lte: to }, endDate: { $gte: from } },
    { sort: { startDate: 1, createdAt: 1 } }
  ).fetchAsync();
}

/** Where a visit stands today: upcoming, in progress, to be completed, ... */
export const getVisitPhase = (
  visit: Pick<VisitDocument, 'status' | 'startDate' | 'endDate'>
) => visitPhaseOf(visit, todayInKarachi());

/** The indexes the visit pages and the calendar rely on. */
export async function ensureVisitIndexes() {
  const visits = Visits.rawCollection();
  await visits.createIndex({ startDate: 1, endDate: 1 });
  await visits.createIndex({ status: 1, startDate: 1 });
  await visits.createIndex({ 'travellers.personId': 1 });

  const locations = VisitLocations.rawCollection();
  await locations.createIndex({ visitId: 1, visitDate: 1 });
  await locations.createIndex({ locationId: 1, visitDate: -1 });
  await locations.createIndex({ 'people.personId': 1 });

  const items = ActionItems.rawCollection();
  await items.createIndex({ visitId: 1 });
  await items.createIndex({ visitLocationId: 1 });
  await items.createIndex({ status: 1, dueDate: 1 });
  await items.createIndex({ assigneeId: 1, status: 1 });
}
