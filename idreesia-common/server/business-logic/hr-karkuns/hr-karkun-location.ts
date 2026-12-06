import { OrgLocationTypes } from 'meteor/idreesia-common/constants/organization';
import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';

import { findMultanCityLocation } from '../common/people/picker-people';
import { hrError } from '../hr-common/errors';

/*
 * The karkuns of this module all belong to Multan: its lists and pickers show
 * the karkuns of Multan only, so a karkun given another city would drop out of
 * the module with no way back. Their city is always Multan, and their mehfil,
 * if any, one of the mehfils of Multan.
 */

export interface HrKarkunLocationInput {
  cityLocationId?: string | null;
  mehfilLocationId?: string | null;
}

/**
 * Checks a karkun's city and mehfil are Multan and one of its mehfils, and
 * returns Multan with the mehfil (null for none).
 */
export async function requireMultanKarkunLocation({
  cityLocationId,
  mehfilLocationId,
}: HrKarkunLocationInput) {
  const city = await findMultanCityLocation();
  if (!city) throw hrError('NOT_FOUND', 'Multan city is not configured.');

  if (cityLocationId && cityLocationId !== city._id) {
    throw hrError(
      'BAD_USER_INPUT',
      'Karkuns here belong to Multan. Please select Multan or one of its mehfils.'
    );
  }
  if (mehfilLocationId) {
    const mehfil = await OrgLocations.findOneAsync({ _id: { $eq: mehfilLocationId } });
    if (!mehfil || mehfil.type !== OrgLocationTypes.MEHFIL || mehfil.parentId !== city._id) {
      throw hrError('BAD_USER_INPUT', 'Please select a mehfil of Multan.');
    }
  }
  return { city, mehfilLocationId: mehfilLocationId || null };
}
