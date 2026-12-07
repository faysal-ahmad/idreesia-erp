import { DataSource } from 'meteor/idreesia-common/constants';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { DutyDayOverrides, Teams } from 'meteor/idreesia-common/server/collections/hr';

import { createPerson, removePerson } from '../common/people/people-mutations';
import { karkunToPerson } from '../common/people/person-conversion';
import { todayInKarachi } from '../hr-common/duty-planning-dates';
import { assertHrPersonRole, updateHrPerson } from '../hr-common/hr-people';
import { ensureDutyDayAttendancesForTeam, ensureDutyPlanIndexes } from './duty-planning';
import {
  requireMultanKarkunLocation,
  type HrKarkunLocationInput,
} from './hr-karkun-location';

interface Actor {
  _id: string;
}

/** Adds a new person as a karkun of Multan (and, optionally, of one of its mehfils). */
export async function createHrKarkun(
  values: HrKarkunLocationInput & Record<string, unknown>,
  user: Actor
) {
  const { city, mehfilLocationId } = await requireMultanKarkunLocation(values);
  const personValues = await karkunToPerson({
    ...values,
    isKarkun: true,
    isVisitor: true,
    cityLocationId: city._id,
    mehfilLocationId: mehfilLocationId ?? undefined,
    dataSource: DataSource.HR,
    visitorData: {
      city: city.name,
      country: 'Pakistan',
    },
  });
  return createPerson(personValues, user);
}

/** Saves a karkun's general details; their city and mehfil stay in Multan. */
export async function updateHrKarkun(
  values: { _id: string } & HrKarkunLocationInput & Record<string, unknown>,
  user: Actor
) {
  await requireMultanKarkunLocation(values);
  return updateHrPerson('karkun', values, user);
}

/**
 * Deletes a karkun (a soft delete) and takes them off duty: they leave every
 * team (and any coordinator role with it) and every future day they were
 * added to or marked absent on. Each team's past and current days are locked
 * first, so the days they were on duty keep them.
 */
export async function deleteHrKarkun(karkunId: string, user: Actor) {
  // Indexes are created outside the transaction, which can't create them.
  await ensureDutyPlanIndexes();
  return runInTransaction(async () => {
    await assertHrPersonRole(karkunId, 'karkun');

    const teams = (await Teams.find(
      { 'members.karkunId': karkunId },
      { fields: { _id: 1 } }
    ).fetchAsync()) as Array<{ _id: string }>;
    for (const team of teams) {
      await ensureDutyDayAttendancesForTeam(team._id);
      await Teams.updateAsync(team._id, { $pull: { members: { karkunId } } });
    }

    const future = { date: { $gt: todayInKarachi() } };
    await DutyDayOverrides.updateAsync(
      { ...future, $or: [{ addedKarkunIds: karkunId }, { absentKarkunIds: karkunId }] },
      { $pull: { addedKarkunIds: karkunId, absentKarkunIds: karkunId } },
      { multi: true }
    );
    // A day change left with nothing in it is no change.
    await DutyDayOverrides.removeAsync({
      ...future,
      addedKarkunIds: { $size: 0 },
      absentKarkunIds: { $size: 0 },
    });

    return removePerson(karkunId, user);
  });
}
