import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  karkunToPerson,
  updatePerson,
} from 'meteor/idreesia-common/server/business-logic/common/people';

import { hrError } from '../hr-common/errors';
import { requireMultanKarkunLocation } from './hr-karkun-location';

export interface PromoteKarkunLocation {
  /** The city the person belongs to as a karkun: Multan. */
  cityLocationId: string;
  /** Their mehfil, which must be one of Multan's. Optional. */
  mehfilLocationId?: string | null;
}

/**
 * Makes a person (a visitor or an employee) a karkun of Multan and,
 * optionally, one of its mehfils. Visitors have no karkun location, so it is set here.
 */
export async function promoteToKarkun(
  personId: string,
  { cityLocationId, mehfilLocationId }: PromoteKarkunLocation,
  user: { _id: string }
) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync(personId);
    if (!person || person.deletedAt) {
      throw hrError('NOT_FOUND', 'Person not found.');
    }
    if (person.isKarkun) {
      throw hrError('CONFLICT', 'This person is already a karkun.');
    }

    if (!cityLocationId) {
      throw hrError('BAD_USER_INPUT', 'Please select a city.');
    }
    // Karkuns of this module belong to Multan (see hr-karkun-location.ts).
    await requireMultanKarkunLocation({ cityLocationId, mehfilLocationId });

    const personValues = await karkunToPerson({
      _id: personId,
      cityLocationId,
      mehfilLocationId: mehfilLocationId || undefined,
    });
    // Keep the visitor city the person already has. karkunToPerson would
    // replace it with the karkun city name.
    if (person.visitorData?.city) {
      delete personValues.visitorData;
    }
    return updatePerson(personValues as Parameters<typeof updatePerson>[0], user);
  });
}
