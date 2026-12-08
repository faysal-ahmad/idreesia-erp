import { DataSource } from 'meteor/idreesia-common/constants';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import { People } from 'meteor/idreesia-common/server/collections/common';

import { createPerson, updatePerson } from '../common/people/people-mutations';
import { karkunToPerson } from '../common/people/person-conversion';
import { searchPeople } from '../common/people/search-people';
import { setPersonImage } from '../common/set-person-image';
import { deleteHrKarkun } from '../hr-karkuns/hr-karkun-mutations';
import { mehfilCoordinationError } from './errors';
import { type ActingUser } from './internal';
import {
  requireKarkunLocation,
  type MehfilCoordinationKarkunLocationInput,
} from './karkun-location';

/** The people this module works with: every current karkun, of any city. */
export const mehfilCoordinationKarkunSelector = () => ({
  isKarkun: true,
  deletedAt: { $exists: false },
});

/** Throws NOT_FOUND unless the person is a current karkun. */
export async function assertMehfilCoordinationKarkun(personId: string) {
  const person = await People.findOneAsync(
    { _id: { $eq: personId }, ...mehfilCoordinationKarkunSelector() },
    { fields: { _id: 1 } }
  );
  if (!person) throw mehfilCoordinationError('NOT_FOUND', 'Karkun not found.');
}

/** One of this module's karkuns, or undefined. */
export async function findMehfilCoordinationKarkun(personId: string) {
  return People.findOneAsync({
    _id: { $eq: personId },
    ...mehfilCoordinationKarkunSelector(),
  });
}

export interface MehfilCoordinationKarkunFilter {
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  bloodGroup?: string | null;
  /** A city or mehfil: its karkuns, by their city or their mehfil. */
  locationId?: string | null;
  pageIndex?: string | null;
  pageSize?: string | null;
}

/** A page of the karkuns of every city, for the karkuns list. */
export async function searchMehfilCoordinationKarkuns(
  filter: MehfilCoordinationKarkunFilter = {}
) {
  const { locationId, ...params } = filter;
  const result = (await searchPeople(
    {
      ...params,
      ...(locationId ? { locationIds: [locationId] } : {}),
    },
    { includeKarkuns: true }
  )) as { data: unknown[]; totalResults: number };
  return { data: result.data, totalResults: result.totalResults };
}

/** Adds a new person as a karkun of a city (and, optionally, one of its mehfils). */
export async function createMehfilCoordinationKarkun(
  values: MehfilCoordinationKarkunLocationInput & Record<string, unknown>,
  user: ActingUser
) {
  const { city, mehfilLocationId } = await requireKarkunLocation(values);
  const personValues = await karkunToPerson({
    ...values,
    isKarkun: true,
    isVisitor: true,
    cityLocationId: city._id,
    mehfilLocationId: mehfilLocationId ?? undefined,
    dataSource: DataSource.OPERATIONS,
    visitorData: {
      city: city.name,
      country: 'Pakistan',
    },
  });
  return createPerson(personValues, user);
}

/** Saves a karkun's general details, including their city and mehfil. */
export async function updateMehfilCoordinationKarkun(
  values: { _id: string } & MehfilCoordinationKarkunLocationInput & Record<string, unknown>,
  user: ActingUser
) {
  return runInTransaction(async () => {
    await assertMehfilCoordinationKarkun(values._id);
    const { city, mehfilLocationId } = await requireKarkunLocation(values);
    const personValues = await karkunToPerson({
      ...values,
      cityLocationId: city._id,
      mehfilLocationId,
    });
    return updatePerson(personValues, user);
  });
}

/**
 * Makes a person (a visitor or an employee) a karkun of a city and,
 * optionally, one of its mehfils.
 */
export async function promoteMehfilCoordinationKarkun(
  personId: string,
  location: MehfilCoordinationKarkunLocationInput,
  user: ActingUser
) {
  return runInTransaction(async () => {
    const person = await People.findOneAsync({ _id: { $eq: personId } });
    if (!person || person.deletedAt) {
      throw mehfilCoordinationError('NOT_FOUND', 'Person not found.');
    }
    if (person.isKarkun) {
      throw mehfilCoordinationError('CONFLICT', 'This person is already a karkun.');
    }

    const { city, mehfilLocationId } = await requireKarkunLocation(location);
    const personValues = await karkunToPerson({
      _id: personId,
      cityLocationId: city._id,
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

/**
 * Deletes a karkun (a soft delete). It goes through the HR karkun delete so
 * that a karkun on a Multan duty team leaves it, as any deleted karkun does.
 */
export async function deleteMehfilCoordinationKarkun(personId: string, user: ActingUser) {
  await assertMehfilCoordinationKarkun(personId);
  return deleteHrKarkun(personId, user);
}

export async function setMehfilCoordinationKarkunImage(
  personId: string,
  imageData: string,
  user: ActingUser
) {
  await assertMehfilCoordinationKarkun(personId);
  return setPersonImage(user, personId, imageData);
}
