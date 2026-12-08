import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';

import { mehfilCoordinationError } from './errors';

/*
 * Every karkun saved here has a city, and their mehfil, if any, is one of
 * that city's.
 */

export interface MehfilCoordinationKarkunLocationInput {
  cityLocationId?: string | null;
  mehfilLocationId?: string | null;
}

/**
 * Checks a karkun's city is a city and their mehfil (when given) one of its
 * mehfils, and returns the city with the mehfil (null for none).
 */
export async function requireKarkunLocation({
  cityLocationId,
  mehfilLocationId,
}: MehfilCoordinationKarkunLocationInput) {
  if (!cityLocationId) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'Please select a city or a mehfil.');
  }
  const city = await OrgLocations.findOneAsync({ _id: { $eq: cityLocationId } });
  if (!city || city.type !== OrgLocationTypes.CITY) {
    throw mehfilCoordinationError('BAD_USER_INPUT', 'Please select a city or a mehfil.');
  }
  if (mehfilLocationId) {
    const mehfil = await OrgLocations.findOneAsync({ _id: { $eq: mehfilLocationId } });
    if (!mehfil || mehfil.type !== OrgLocationTypes.MEHFIL || mehfil.parentId !== city._id) {
      throw mehfilCoordinationError('BAD_USER_INPUT', `Please select a mehfil of ${city.name}.`);
    }
  }
  return { city, mehfilLocationId: mehfilLocationId || null };
}
