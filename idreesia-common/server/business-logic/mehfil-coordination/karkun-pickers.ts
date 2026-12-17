import {
  searchPickerPeople,
  type PickerPeopleParams,
} from 'meteor/idreesia-common/server/business-logic/common/people/picker-people';

import { getTeamMemberIds } from './team-internal';

/**
 * People who are not karkuns yet (visitors and employees), to make a karkun,
 * with only the fields needed to pick a person.
 */
export async function searchMehfilCoordinationKarkunCandidatePeople(
  params: PickerPeopleParams
) {
  return searchPickerPeople(params, { flags: { includeKarkuns: false } });
}

/**
 * Karkuns of any city who have an unlocked user account (a permission or a
 * group belongs to a user), to give a permission to or add to a group.
 */
export async function searchMehfilCoordinationPermissionKarkuns(
  params: PickerPeopleParams
) {
  return searchPickerPeople(params, {
    filter: { userAccount: 'active' },
    flags: { includeKarkuns: true },
  });
}

/** Team members who are still karkuns, to put on a visit as travellers. */
export async function searchMehfilCoordinationVisitTravellerKarkuns(
  params: PickerPeopleParams
) {
  return searchPickerPeople(params, {
    filter: { personIds: await getTeamMemberIds() },
    flags: { includeKarkuns: true },
  });
}

/**
 * Karkuns to put on a visit: as someone to meet or the assignee of an action
 * item. With a location, only those of that city or mehfil.
 */
export async function searchMehfilCoordinationVisitKarkuns(
  params: PickerPeopleParams,
  locationId?: string | null
) {
  return searchPickerPeople(params, {
    filter: locationId ? { locationIds: [locationId] } : undefined,
    flags: { includeKarkuns: true },
  });
}

/** Karkuns of any city, to put on the mehfil coordination team. */
export async function searchMehfilCoordinationTeamKarkuns(params: PickerPeopleParams) {
  return searchPickerPeople(params, { flags: { includeKarkuns: true } });
}
