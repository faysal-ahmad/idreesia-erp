import { KarkunDocumentTargetType } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Duties,
  DutyDayAttendances,
  DutyDayOverrides,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunAudits,
  KarkunDocumentAssignments,
  KarkunInductionTemplates,
  KarkunNcrs,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';
import { VisitorStays } from 'meteor/idreesia-common/server/collections/security';

import { hrError } from '../hr-common/errors';

/*
 * Setup of the duties of this module (non-mehfil duties), their shifts and
 * their locations. A duty, shift or location that anything still refers to
 * can't be deleted, and a shift or location in use can't be moved to another
 * duty: the plans, attendance records and quality records pointing at it
 * would be left behind.
 */

interface Actor {
  _id: string;
}

interface FindOneCollection {
  findOneAsync(selector: object, options?: object): Promise<unknown>;
}

interface UseCheck {
  label: string;
  collection: FindOneCollection;
  selector: object;
}

const anyMatch = async ({ collection, selector }: UseCheck) =>
  !!(await collection.findOneAsync(selector, { fields: { _id: 1 } }));

/**
 * The labels of the checks that match, in the order given. One at a time:
 * operations inside a transaction must not run in parallel.
 */
async function matchingUses(checks: UseCheck[]) {
  const labels: string[] = [];
  for (const check of checks) {
    if (await anyMatch(check)) labels.push(check.label);
  }
  return labels;
}

const listOf = (labels: string[]) =>
  labels.length <= 1
    ? labels.join('')
    : `${labels.slice(0, -1).join(', ')} and ${labels[labels.length - 1]}`;

/** What still refers to a duty, e.g. ['shifts', 'teams']; empty when nothing does. */
export async function getDutyUses(dutyId: string) {
  return matchingUses([
    { label: 'shifts', collection: DutyShifts, selector: { dutyId } },
    { label: 'locations', collection: DutyLocations, selector: { dutyId } },
    { label: 'teams', collection: Teams, selector: { dutyId } },
    { label: 'team assignments', collection: DutyTeamAssignments, selector: { dutyId } },
    { label: 'day plans', collection: DutyDayOverrides, selector: { dutyId } },
    { label: 'attendance records', collection: DutyDayAttendances, selector: { dutyId } },
    {
      label: 'karkun documents',
      collection: KarkunDocumentAssignments,
      selector: { targetType: KarkunDocumentTargetType.DUTY, targetId: dutyId },
    },
    {
      label: 'induction templates',
      collection: KarkunInductionTemplates,
      selector: { dutyIds: dutyId },
    },
    { label: 'audits', collection: KarkunAudits, selector: { dutyIds: dutyId } },
    { label: 'NCRs', collection: KarkunNcrs, selector: { dutyId } },
    { label: 'visitor stays', collection: VisitorStays, selector: { dutyId } },
  ]);
}

/** What still refers to a duty shift; empty when nothing does. */
export async function getDutyShiftUses(shiftId: string) {
  return matchingUses([
    { label: 'team assignments', collection: DutyTeamAssignments, selector: { shiftId } },
    { label: 'day plans', collection: DutyDayOverrides, selector: { shiftId } },
    { label: 'attendance records', collection: DutyDayAttendances, selector: { shiftId } },
    { label: 'visitor stays', collection: VisitorStays, selector: { shiftId } },
  ]);
}

/** What still refers to a duty location; empty when nothing does. */
export async function getDutyLocationUses(locationId: string) {
  return matchingUses([
    { label: 'team assignments', collection: DutyTeamAssignments, selector: { locationId } },
    { label: 'day plans', collection: DutyDayOverrides, selector: { locationId } },
    { label: 'attendance records', collection: DutyDayAttendances, selector: { locationId } },
    { label: 'NCRs', collection: KarkunNcrs, selector: { locationId } },
  ]);
}

/** Throws unless the duty exists and is one of this module's (non-mehfil) duties. */
async function requireMsDuty(dutyId: string | null | undefined) {
  const duty = dutyId ? await Duties.findOneAsync({ _id: { $eq: dutyId } }) : null;
  if (!duty || duty.isMehfilDuty) {
    throw hrError('BAD_USER_INPUT', 'Please select a valid duty.');
  }
  return duty;
}

/** Deletes a duty of this module, refusing while anything still refers to it. */
export async function removeMsDuty(dutyId: string) {
  return runInTransaction(async () => {
    const duty = await Duties.findOneAsync({ _id: { $eq: dutyId } });
    if (!duty || duty.isMehfilDuty) {
      throw hrError('NOT_FOUND', 'Duty not found.');
    }
    const uses = await getDutyUses(dutyId);
    if (uses.length > 0) {
      throw hrError(
        'CONFLICT',
        `This duty cannot be deleted while it has ${listOf(uses)}. Remove them first.`
      );
    }
    return Duties.removeAsync(dutyId);
  });
}

export interface DutyShiftInput {
  name: string;
  urduName?: string | null;
  dutyId: string;
  startTime?: string | null;
  endTime?: string | null;
}

export async function createDutyShift(input: DutyShiftInput, user: Actor) {
  await requireMsDuty(input.dutyId);
  const date = new Date();
  return DutyShifts.insertAsync({
    name: input.name,
    ...(input.urduName ? { urduName: input.urduName } : {}),
    dutyId: input.dutyId,
    startTime: input.startTime,
    endTime: input.endTime,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
}

export async function updateDutyShift(
  shiftId: string,
  input: DutyShiftInput,
  user: Actor
) {
  return runInTransaction(async () => {
    const shift = await DutyShifts.findOneAsync({ _id: { $eq: shiftId } });
    if (!shift) throw hrError('NOT_FOUND', 'Shift not found.');
    if (shift.dutyId !== input.dutyId) {
      await requireMsDuty(input.dutyId);
      const uses = await getDutyShiftUses(shiftId);
      if (uses.length > 0) {
        throw hrError(
          'CONFLICT',
          `This shift cannot be moved to another duty while it has ${listOf(uses)}.`
        );
      }
    }

    await DutyShifts.updateAsync(shiftId, {
      $set: {
        name: input.name,
        dutyId: input.dutyId,
        startTime: input.startTime,
        endTime: input.endTime,
        updatedAt: new Date(),
        updatedBy: user._id,
        ...(input.urduName ? { urduName: input.urduName } : {}),
      },
      ...(input.urduName ? {} : { $unset: { urduName: '' } }),
    });
  });
}

export async function removeDutyShift(shiftId: string) {
  return runInTransaction(async () => {
    const uses = await getDutyShiftUses(shiftId);
    if (uses.length > 0) {
      throw hrError(
        'CONFLICT',
        `This shift cannot be deleted while it has ${listOf(uses)}.`
      );
    }
    return DutyShifts.removeAsync(shiftId);
  });
}

export interface DutyLocationInput {
  name: string;
  dutyId: string;
}

export async function createDutyLocation(input: DutyLocationInput, user: Actor) {
  await requireMsDuty(input.dutyId);
  const date = new Date();
  return DutyLocations.insertAsync({
    name: input.name,
    dutyId: input.dutyId,
    createdAt: date,
    createdBy: user._id,
    updatedAt: date,
    updatedBy: user._id,
  });
}

export async function updateDutyLocation(
  locationId: string,
  input: DutyLocationInput,
  user: Actor
) {
  return runInTransaction(async () => {
    const location = await DutyLocations.findOneAsync({ _id: { $eq: locationId } });
    if (!location) throw hrError('NOT_FOUND', 'Location not found.');
    if (location.dutyId !== input.dutyId) {
      await requireMsDuty(input.dutyId);
      const uses = await getDutyLocationUses(locationId);
      if (uses.length > 0) {
        throw hrError(
          'CONFLICT',
          `This location cannot be moved to another duty while it has ${listOf(uses)}.`
        );
      }
    }

    await DutyLocations.updateAsync(locationId, {
      $set: {
        name: input.name,
        dutyId: input.dutyId,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
    });
  });
}

export async function removeDutyLocation(locationId: string) {
  return runInTransaction(async () => {
    const uses = await getDutyLocationUses(locationId);
    if (uses.length > 0) {
      throw hrError(
        'CONFLICT',
        `This location cannot be deleted while it has ${listOf(uses)}.`
      );
    }
    return DutyLocations.removeAsync(locationId);
  });
}
