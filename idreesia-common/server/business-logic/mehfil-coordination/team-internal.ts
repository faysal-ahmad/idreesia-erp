import { MehfilCoordinationTeamMembers as TeamMembers } from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { mehfilCoordinationError } from './errors';

/*
 * Team lookups the visit code uses. Kept apart from team-members.ts so visits
 * don't pull in the karkun code.
 */

/** The ids of everyone on the team, current karkuns or not. */
export async function getTeamMemberIds(): Promise<string[]> {
  const members = await TeamMembers.find({}, { fields: { personId: 1 } }).fetchAsync();
  return members.map(({ personId }) => personId);
}

/**
 * Checks the people are on the team, as a visit's travellers must be. Those
 * in `existingIds` are already travellers and may have left the team since.
 */
export async function requireTeamMembers(personIds: string[], existingIds: string[] = []) {
  const toCheck = [...new Set(personIds)].filter(id => !existingIds.includes(id));
  if (!toCheck.length) return;
  const found = await TeamMembers.find({ personId: { $in: toCheck } }).countAsync();
  if (found !== toCheck.length) {
    throw mehfilCoordinationError(
      'BAD_USER_INPUT',
      'Only team members can be added as travellers.'
    );
  }
}
