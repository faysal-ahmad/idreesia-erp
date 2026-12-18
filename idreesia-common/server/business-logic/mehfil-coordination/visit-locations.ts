import { EntityType, OperationType } from 'meteor/idreesia-common/constants/audit';
import {
  VISIT_LOCATION_STATUSES,
  VISIT_MAX_NOTES_LENGTH,
  VisitLocationStatus,
  VisitStatus,
  type VisitLocationStatusValue,
} from 'meteor/idreesia-common/constants/mehfil-coordination-visits';
import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import {
  MehfilCoordinationVisitActionItems as ActionItems,
  MehfilCoordinationVisitLocations as VisitLocations,
  type VisitDocument,
  type VisitLocationDocument,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { mehfilCoordinationError } from './errors';
import { cleanText, type ActingUser } from './internal';
import {
  auditVisitChange,
  cleanLongText,
  createdStamps,
  requireCalendarDate,
  requirePlannedVisit,
  requireRecordableVisit,
  requireVisitKarkuns,
  touchVisit,
  updatedStamps,
  visitChangedConflict,
  visitFieldsUpdate,
} from './visit-internal';

/*
 * The cities and mehfils of a visit: when each is visited, who is met there
 * and the notes taken. The plan (place, date, status) changes only while the
 * visit is planned; notes and people also after it is completed.
 */

const ENTITY = EntityType.MEHFIL_COORDINATION_VISIT_LOCATION;
const LABEL = 'This location';
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const VISITABLE_TYPES: string[] = [OrgLocationTypes.CITY, OrgLocationTypes.MEHFIL];

export async function requireVisitLocation(visitLocationId: string) {
  const record = await VisitLocations.findOneAsync({ _id: { $eq: visitLocationId } });
  if (!record) {
    throw mehfilCoordinationError('NOT_FOUND', 'The location was not found on the visit.');
  }
  return record;
}

export interface VisitLocationValues {
  locationId: string;
  visitDate: string;
  visitTime?: string | null;
  personIds?: string[] | null;
  othersMet?: string | null;
  remarks?: string | null;
}

async function cleanVisitLocation(
  values: VisitLocationValues,
  visit: VisitDocument,
  existing?: VisitLocationDocument
) {
  const { locationId } = values;
  if (locationId !== existing?.locationId) {
    const location = await OrgLocations.findOneAsync({ _id: { $eq: locationId } });
    if (!location || !VISITABLE_TYPES.includes(location.type)) {
      throw mehfilCoordinationError('BAD_USER_INPUT', 'Please select a city or a mehfil.');
    }
  }
  const visitDate = requireCalendarDate(values.visitDate, 'date');
  if (visitDate < visit.startDate || visitDate > visit.endDate) {
    throw mehfilCoordinationError('BAD_USER_INPUT', "The date must be within the visit's dates.");
  }
  const visitTime = cleanText(values.visitTime);
  if (visitTime && !TIME_PATTERN.test(visitTime)) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'Please enter a valid time.');
  }
  const duplicate = await VisitLocations.findOneAsync({
    visitId: { $eq: visit._id },
    locationId: { $eq: locationId },
    visitDate: { $eq: visitDate },
    ...(existing ? { _id: { $ne: existing._id } } : {}),
  });
  if (duplicate) {
    throw mehfilCoordinationError('CONFLICT', 'This location is already on the visit on that date.');
  }

  const personIds = [...new Set(values.personIds ?? [])];
  const current = new Map((existing?.people ?? []).map(person => [person.personId, person]));
  await requireVisitKarkuns(personIds, [...current.keys()]);
  return {
    locationId,
    visitDate,
    visitTime,
    // People already listed keep whether they were met.
    people: personIds.map(personId => current.get(personId) ?? { personId }),
    othersMet: cleanLongText(values.othersMet, 'The others met text'),
    remarks: cleanLongText(values.remarks, 'The remarks text'),
  };
}

/** Writes fields of a visit location, unless it changed since it was read. */
async function saveVisitLocation(
  record: VisitLocationDocument,
  fields: Record<string, unknown>,
  user: ActingUser,
  auditValues: Record<string, unknown> = fields
) {
  const { $set, $unset } = visitFieldsUpdate(fields);
  const changed = await VisitLocations.updateAsync(
    { _id: { $eq: record._id }, version: { $eq: record.version } },
    {
      $set: { ...$set, ...updatedStamps(user) },
      ...($unset ? { $unset } : {}),
      $inc: { version: 1 },
    }
  );
  if (!changed) throw visitChangedConflict(LABEL);
  await touchVisit(record.visitId, user);
  await auditVisitChange(ENTITY, record._id, OperationType.UPDATE, user, auditValues);
  return VisitLocations.findOneAsync(record._id);
}

export async function addVisitLocation(
  visitId: string,
  values: VisitLocationValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const visit = await requirePlannedVisit(visitId);
    const { $set } = visitFieldsUpdate(await cleanVisitLocation(values, visit));
    const _id = await VisitLocations.insertAsync({
      ...($set as unknown as VisitLocationDocument),
      visitId,
      status: VisitLocationStatus.PLANNED,
      version: 1,
      ...createdStamps(user),
    });
    await touchVisit(visitId, user);
    await auditVisitChange(ENTITY, _id, OperationType.CREATE, user, { visitId, ...$set });
    return VisitLocations.findOneAsync(_id);
  });
}

/**
 * Changes a visit location. On a completed visit only the people met and the
 * remarks can change. `version` is the one the user was editing.
 */
export async function updateVisitLocation(
  visitLocationId: string,
  version: number,
  values: VisitLocationValues,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireVisitLocation(visitLocationId);
    const visit = await requireRecordableVisit(record.visitId);
    if (record.version !== version) throw visitChangedConflict(LABEL);
    const clean = await cleanVisitLocation(values, visit, record);
    const moved =
      clean.locationId !== record.locationId ||
      clean.visitDate !== record.visitDate ||
      clean.visitTime !== record.visitTime;
    if (moved && visit.status !== VisitStatus.PLANNED) {
      throw mehfilCoordinationError(
        'CONFLICT',
        'The visit is completed. Reopen it to change the location or its date.'
      );
    }
    if (clean.locationId !== record.locationId && record.status === VisitLocationStatus.VISITED) {
      throw mehfilCoordinationError('CONFLICT', 'A visited location can not be replaced by another.');
    }
    if (record.status === VisitLocationStatus.VISITED && clean.visitDate > todayInKarachi()) {
      throw mehfilCoordinationError('CONFLICT', 'A visited location can not have a future date.');
    }
    if (clean.locationId !== record.locationId) {
      await ActionItems.updateAsync(
        { visitLocationId: { $eq: visitLocationId } },
        { $set: { locationId: clean.locationId } },
        { multi: true }
      );
    }
    return saveVisitLocation(record, clean, user);
  });
}

/** Marks a location visited (from its date on), skipped (with a reason) or planned again. */
export async function setVisitLocationStatus(
  visitLocationId: string,
  status: string,
  reason: string | null | undefined,
  user: ActingUser
) {
  if (!VISIT_LOCATION_STATUSES.includes(status as VisitLocationStatusValue)) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'That is not a location status.');
  }
  return runInTransaction(async () => {
    const record = await requireVisitLocation(visitLocationId);
    await requirePlannedVisit(record.visitId);
    if (status === VisitLocationStatus.VISITED && record.visitDate > todayInKarachi()) {
      throw mehfilCoordinationError('CONFLICT', 'A location can be marked visited from its date on.');
    }
    const skipReason =
      status === VisitLocationStatus.SKIPPED ? cleanLongText(reason, 'The reason') : null;
    if (status === VisitLocationStatus.SKIPPED && !skipReason) {
      throw mehfilCoordinationError('BAD_USER_INPUT', 'Please say why the location was skipped.');
    }
    return saveVisitLocation(record, { status, skipReason }, user);
  });
}

/** Records whether a person was met; null clears it. */
export async function setVisitPersonMet(
  visitLocationId: string,
  personId: string,
  met: boolean | null | undefined,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const record = await requireVisitLocation(visitLocationId);
    await requireRecordableVisit(record.visitId);
    if (!record.people.some(person => person.personId === personId)) {
      throw mehfilCoordinationError('NOT_FOUND', 'That person is not listed at this location.');
    }
    const people = record.people.map(person => {
      if (person.personId !== personId) return person;
      return typeof met === 'boolean' ? { personId, met } : { personId };
    });
    return saveVisitLocation(record, { people }, user);
  });
}

/**
 * Saves the visit notes; blank clears them. `previousUpdatedAt` is when the
 * notes the user started from were saved (null for none), so that two people
 * writing at once don't overwrite each other.
 */
export async function setVisitLocationNotes(
  visitLocationId: string,
  notes: string | null | undefined,
  previousUpdatedAt: string | null | undefined,
  user: ActingUser
) {
  const text = cleanLongText(notes, 'The notes text', VISIT_MAX_NOTES_LENGTH);
  return runInTransaction(async () => {
    const record = await requireVisitLocation(visitLocationId);
    await requireRecordableVisit(record.visitId);
    const savedAt = record.notesUpdatedAt ? String(record.notesUpdatedAt.getTime()) : '';
    if (savedAt !== (previousUpdatedAt ?? '')) {
      throw mehfilCoordinationError(
        'CONFLICT',
        'Someone else saved these notes while you were writing. Copy your text, then reload.'
      );
    }
    return saveVisitLocation(
      record,
      { notes: text, notesUpdatedAt: new Date(), notesUpdatedBy: user._id },
      user,
      { notes: text ? 'updated' : 'cleared' }
    );
  });
}

/** Takes a location off a planned visit, unless something was recorded there. */
export async function removeVisitLocation(visitLocationId: string, user: ActingUser) {
  return runInTransaction(async () => {
    const record = await requireVisitLocation(visitLocationId);
    await requirePlannedVisit(record.visitId);
    const items = await ActionItems.find({ visitLocationId: { $eq: visitLocationId } }).countAsync();
    if (record.notes || items) {
      throw mehfilCoordinationError(
        'CONFLICT',
        'This location has notes or action items. Mark it skipped instead.'
      );
    }
    await VisitLocations.removeAsync({ _id: { $eq: visitLocationId } });
    await touchVisit(record.visitId, user);
    await auditVisitChange(ENTITY, visitLocationId, OperationType.DELETE, user, {
      visitId: record.visitId,
      locationId: record.locationId,
    });
    return true;
  });
}
