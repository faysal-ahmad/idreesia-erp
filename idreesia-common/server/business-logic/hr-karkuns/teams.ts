import { KarkunDocumentTargetType } from 'meteor/idreesia-common/constants/hr/karkun-qms';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  Duties,
  KarkunDocumentAssignments,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { DAYS_OF_WEEK, isDayOfWeek } from '../hr-common/duty-planning-dates';
import {
  ensureDutyDayAttendancesForTeam,
  ensureDutyPlanIndexes,
  setTeamAssignment,
  teamIsAssigned,
} from './duty-planning';
import { ensureKarkuns } from './ensure-karkuns';

/*
 * Team membership changes. Each locks the team's past and current duty days
 * first, so the change only affects days still being planned; the locking
 * and the change are one transaction.
 */

const normalizeDaysOfWeek = (
  daysOfWeek: Array<string | null> | null | undefined
) => {
  const selected = new Set<string>();
  for (const day of daysOfWeek ?? []) {
    if (!day || !isDayOfWeek(day)) {
      throw new Error('Please select valid days.');
    }
    selected.add(day);
  }
  if (selected.size === 0) {
    throw new Error('Please select at least one day.');
  }
  return DAYS_OF_WEEK.filter(day => selected.has(day));
};

interface Actor {
  _id: string;
}

export interface TeamInput {
  name: string;
  description?: string | null;
  dutyId: string;
  // The duty location and shift the team covers, from tomorrow.
  locationId?: string | null;
  shiftId?: string | null;
}

const ensureDuty = async (dutyId: string | null | undefined) => {
  if (!dutyId) {
    throw new Error('Please select a duty for the team.');
  }
  const duty = await Duties.findOneAsync(dutyId);
  if (!duty || duty.isMehfilDuty) {
    throw new Error('Please select a valid duty.');
  }
};

export async function createTeam(input: TeamInput, user: Actor) {
  await ensureDuty(input.dutyId);
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    const date = new Date();
    const teamId = await Teams.insertAsync({
      name: input.name,
      description: input.description,
      dutyId: input.dutyId,
      members: [],
      createdAt: date,
      createdBy: user._id,
      updatedAt: date,
      updatedBy: user._id,
    });
    await setTeamAssignment({
      teamId,
      locationId: input.locationId,
      shiftId: input.shiftId,
      user,
    });
    return teamId;
  });
}

// A duty change moves the team off its old location and shift (from
// tomorrow), so the new duty's location and shift come with it, or none.
export async function updateTeam(teamId: string, input: TeamInput, user: Actor) {
  await ensureDuty(input.dutyId);
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    const team = await Teams.findOneAsync(teamId);
    if (!team) throw new Error('Team not found.');

    await Teams.updateAsync(teamId, {
      $set: {
        name: input.name,
        description: input.description,
        dutyId: input.dutyId,
        updatedAt: new Date(),
        updatedBy: user._id,
      },
    });
    await setTeamAssignment({
      teamId,
      locationId: input.locationId,
      shiftId: input.shiftId,
      user,
    });
  });
}

export async function removeTeam(teamId: string) {
  if (await teamIsAssigned(teamId)) {
    throw new Error(
      'This team is assigned to a duty shift and cannot be deleted. Clear its location and shift first.'
    );
  }
  const documentCount = await KarkunDocumentAssignments.find({
    targetType: KarkunDocumentTargetType.TEAM,
    targetId: teamId,
  }).countAsync();
  if (documentCount > 0) {
    throw new Error(
      `This team is assigned ${documentCount} quality document(s) and cannot be deleted. Remove it from those documents first.`
    );
  }
  return Teams.removeAsync(teamId);
}

/** Updates one member of a team, failing if the karkun is not a member. */
export async function updateTeamMember(
  teamId: string,
  karkunId: string,
  modifier: Record<string, unknown>
) {
  const updated = await Teams.updateAsync(
    { _id: teamId, 'members.karkunId': karkunId },
    modifier
  );
  if (updated === 0) {
    throw new Error('This person is not a member of the team.');
  }
}

export async function addTeamMember(
  teamId: string,
  karkunId: string,
  daysOfWeek: Array<string | null> | null | undefined
) {
  const days = normalizeDaysOfWeek(daysOfWeek);
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    const team = await Teams.findOneAsync(teamId);
    if (!team) throw new Error('Team not found.');
    await ensureKarkuns([karkunId], { excludeDeleted: true });

    await ensureDutyDayAttendancesForTeam(teamId);
    const added = await Teams.updateAsync(
      { _id: teamId, 'members.karkunId': { $ne: karkunId } },
      { $push: { members: { karkunId, daysOfWeek: days } } }
    );
    if (added === 0) {
      throw new Error('This person is already a member of the team.');
    }
  });
}

export async function updateTeamMemberDays(
  teamId: string,
  karkunId: string,
  daysOfWeek: Array<string | null> | null | undefined
) {
  const days = normalizeDaysOfWeek(daysOfWeek);
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    await ensureDutyDayAttendancesForTeam(teamId);
    await updateTeamMember(teamId, karkunId, {
      $set: { 'members.$.daysOfWeek': days },
    });
  });
}

export async function removeTeamMember(teamId: string, karkunId: string) {
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    const team = await Teams.findOneAsync(teamId);
    if (!team) throw new Error('Team not found.');
    await ensureDutyDayAttendancesForTeam(teamId);
    await Teams.updateAsync(teamId, {
      $pull: { members: { karkunId } },
    });
  });
}
