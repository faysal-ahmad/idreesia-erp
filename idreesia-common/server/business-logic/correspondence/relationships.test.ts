import { beforeEach, describe, expect, it } from 'vitest';

import { CorrespondenceRelationships } from 'meteor/idreesia-common/server/collections/correspondence';

import {
  createCorrespondenceIndexes,
  createPerson,
  getRelationship,
  listRelationships,
  removeRelationship,
  setRelationship,
} from './index';

const ali = { _id: 'ali' };
const code = (value: string) => ({ extensions: { code: value } });

let bilal: string;
let amina: string;

const relate = async (
  personId: string,
  relatedPersonId: string,
  relationship: string,
  description?: string
) => setRelationship({ personId, relatedPersonId, relationship, description }, ali);
const newPerson = async (name: string) =>
  (await createPerson({ name, mobileNumber: '0300 1234567' }, ali))._id;

beforeEach(async () => {
  await createCorrespondenceIndexes();
  bilal = await newPerson('Bilal');
  amina = await newPerson('Amina');
});

describe('how two people are related', () => {
  it.each([
    ['child', 'parent'],
    ['grandparent', 'grandchild'],
    ['nephew-niece', 'uncle-aunt'],
    ['spouse', 'spouse'],
  ])('reads the right way round from either side: %s and %s', async (relationship, inverse) => {
    // Whichever of them has the lower id.
    for (const [one, two] of [
      [bilal, amina],
      [amina, bilal],
    ]) {
      expect(await relate(one, two, relationship)).toMatchObject({
        personId: one,
        relatedPersonId: two,
        relationship,
      });
      expect(await getRelationship(two, one)).toMatchObject({
        personId: two,
        relatedPersonId: one,
        relationship: inverse,
      });
    }
    expect(await CorrespondenceRelationships.find({}).countAsync()).toBe(1);
  });

  it('is listed for each of them, and can be corrected and removed', async () => {
    const omar = await newPerson('Omar');
    await relate(bilal, amina, 'other', ' Caretaker ');
    await relate(omar, bilal, 'friend');
    expect(await listRelationships(bilal)).toMatchObject([
      { relatedPersonId: amina, relationship: 'other', description: 'Caretaker' },
      { relatedPersonId: omar, relationship: 'friend' },
    ]);
    const { _id, description } = await relate(amina, bilal, 'parent');
    expect(description).toBeUndefined();
    expect(await listRelationships(amina)).toMatchObject([{ _id, relationship: 'parent' }]);
    await removeRelationship(_id, ali);
    expect(await getRelationship(bilal, amina)).toBeNull();
    await expect(removeRelationship(_id, ali)).rejects.toMatchObject(code('NOT_FOUND'));
  });

  it('needs two known people and a known relationship', async () => {
    await expect(relate(bilal, bilal, 'friend')).rejects.toThrow(/two different people/);
    await expect(relate(bilal, 'gone', 'friend')).rejects.toMatchObject(code('NOT_FOUND'));
    await expect(relate(bilal, amina, 'boss')).rejects.toMatchObject(code('BAD_USER_INPUT'));
    await expect(relate(bilal, amina, 'other', ' ')).rejects.toMatchObject(code('BAD_USER_INPUT'));
  });

  it('is recorded once when two agents do it at the same moment', async () => {
    const results = await Promise.allSettled([
      relate(bilal, amina, 'child'),
      relate(amina, bilal, 'parent'),
    ]);
    expect(results.some(result => result.status === 'fulfilled')).toBe(true);
    expect(await CorrespondenceRelationships.find({}).countAsync()).toBe(1);
  });
});
