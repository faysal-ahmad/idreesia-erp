import { describe, expect, it, vi } from 'vitest';

import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';

import {
  createMehfilCoordinationKarkun,
  deleteMehfilCoordinationKarkun,
  findMehfilCoordinationKarkun,
  promoteMehfilCoordinationKarkun,
  searchMehfilCoordinationKarkuns,
  updateMehfilCoordinationKarkun,
} from './karkuns';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

// Face recognition needs native OpenCV, which setPersonImage pulls in.
vi.mock('meteor/idreesia-common/server/business-logic/common/compute-image-vector-data', () => ({
  computeVectorFromImageBuffer: vi.fn(),
}));

type Doc = Record<string, unknown>;

const raw = (collection: { rawCollection(): unknown }, doc: Doc) =>
  (collection.rawCollection() as { insertOne(d: Doc): Promise<unknown> }).insertOne(doc);

const user = { _id: 'u1' };

const errorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  return 'resolved';
};

const seedLocations = async () => {
  await raw(OrgLocations, { _id: 'pakistan', name: 'Pakistan', type: 'country' });
  for (const [id, name] of [
    ['multan', 'Multan'],
    ['lahore', 'Lahore'],
    ['karachi', 'Karachi'],
  ]) {
    await raw(OrgLocations, {
      _id: id,
      name,
      type: 'city',
      parentId: 'pakistan',
      allParentIds: ['pakistan'],
    });
  }
  await raw(OrgLocations, { _id: 'm-multan', name: 'Mehfil M', type: 'mehfil', parentId: 'multan' });
  await raw(OrgLocations, { _id: 'm-lahore', name: 'Mehfil L', type: 'mehfil', parentId: 'lahore' });
};

const seedKarkun = (id: string, cityLocationId: string | null, extra: Doc = {}) =>
  raw(People, {
    _id: id,
    isKarkun: true,
    sharedData: { name: `Karkun ${id}` },
    karkunData: cityLocationId ? { cityLocationId } : {},
    ...extra,
  });

describe('searchMehfilCoordinationKarkuns', () => {
  it('lists the karkuns of every city, Multan included, and those with no city', async () => {
    await seedLocations();
    await seedKarkun('k-multan', 'multan');
    await seedKarkun('k-lahore', 'lahore');
    await seedKarkun('k-karachi', 'karachi');
    await seedKarkun('k-none', null);
    await seedKarkun('k-deleted', 'lahore', { deletedAt: new Date() });
    await raw(People, { _id: 'visitor', isVisitor: true, sharedData: { name: 'Visitor' } });

    const result = await searchMehfilCoordinationKarkuns({});
    expect((result.data as Doc[]).map(person => person._id).sort()).toEqual([
      'k-karachi',
      'k-lahore',
      'k-multan',
      'k-none',
    ]);
    expect(result.totalResults).toBe(4);
  });

  it('narrows the list to a city or a mehfil', async () => {
    await seedLocations();
    await seedKarkun('k-lahore', 'lahore');
    await seedKarkun('k-lahore-m', 'lahore', {
      karkunData: { cityLocationId: 'lahore', mehfilLocationId: 'm-lahore' },
    });
    await seedKarkun('k-karachi', 'karachi');

    const byCity = await searchMehfilCoordinationKarkuns({ locationId: 'lahore' });
    expect((byCity.data as Doc[]).map(person => person._id).sort()).toEqual([
      'k-lahore',
      'k-lahore-m',
    ]);
    const byMehfil = await searchMehfilCoordinationKarkuns({ locationId: 'm-lahore' });
    expect((byMehfil.data as Doc[]).map(person => person._id)).toEqual(['k-lahore-m']);
    await seedKarkun('k-multan', 'multan');
    const byMultan = await searchMehfilCoordinationKarkuns({ locationId: 'multan' });
    expect((byMultan.data as Doc[]).map(person => person._id)).toEqual(['k-multan']);
  });
});

describe('finding karkuns by id', () => {
  it('reaches current karkuns of any city, but not deleted karkuns or non-karkuns', async () => {
    await seedLocations();
    await seedKarkun('k-multan', 'multan');
    await seedKarkun('k-lahore', 'lahore');
    await seedKarkun('k-deleted', 'lahore', { deletedAt: new Date() });
    await raw(People, { _id: 'visitor', isVisitor: true, sharedData: { name: 'Visitor' } });

    expect((await findMehfilCoordinationKarkun('k-lahore'))?._id).toBe('k-lahore');
    expect((await findMehfilCoordinationKarkun('k-multan'))?._id).toBe('k-multan');
    expect(await findMehfilCoordinationKarkun('k-deleted')).toBeUndefined();
    expect(await findMehfilCoordinationKarkun('visitor')).toBeUndefined();
  });
});

describe('createMehfilCoordinationKarkun', () => {
  it('adds a karkun of a city, with one of its mehfils', async () => {
    await seedLocations();

    const id = await createMehfilCoordinationKarkun(
      { name: 'Ali', cityLocationId: 'lahore', mehfilLocationId: 'm-lahore' },
      user
    );

    const person = await People.findOneAsync(id as unknown as string);
    expect(person?.isKarkun).toBe(true);
    expect(person?.karkunData?.cityLocationId).toBe('lahore');
    expect(person?.karkunData?.mehfilLocationId).toBe('m-lahore');
  });

  it('accepts Multan', async () => {
    await seedLocations();

    const id = await createMehfilCoordinationKarkun(
      { name: 'Ali', cityLocationId: 'multan', mehfilLocationId: 'm-multan' },
      user
    );
    expect((await People.findOneAsync(id as unknown as string))?.karkunData?.cityLocationId).toBe(
      'multan'
    );
  });

  it('refuses no city, a mehfil of another city and a location that is not a city', async () => {
    await seedLocations();

    expect(await errorCode(createMehfilCoordinationKarkun({ name: 'Ali' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(
      await errorCode(
        createMehfilCoordinationKarkun(
          { name: 'Ali', cityLocationId: 'karachi', mehfilLocationId: 'm-lahore' },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(
      await errorCode(createMehfilCoordinationKarkun({ name: 'Ali', cityLocationId: 'm-lahore' }, user))
    ).toBe('BAD_USER_INPUT');
    expect(await People.find({}).countAsync()).toBe(0);
  });
});

describe('updateMehfilCoordinationKarkun', () => {
  it('saves a karkun and can move them to another city', async () => {
    await seedLocations();
    await seedKarkun('k1', 'lahore');

    await updateMehfilCoordinationKarkun(
      { _id: 'k1', name: 'Ali Raza', cityLocationId: 'karachi', mehfilLocationId: null },
      user
    );

    const person = await People.findOneAsync('k1');
    expect(person?.sharedData?.name).toBe('Ali Raza');
    expect(person?.karkunData?.cityLocationId).toBe('karachi');
  });

  it('saves a karkun of Multan, and can move a karkun to Multan', async () => {
    await seedLocations();
    await seedKarkun('k-multan', 'multan');
    await seedKarkun('k1', 'lahore');

    await updateMehfilCoordinationKarkun(
      { _id: 'k-multan', name: 'X', cityLocationId: 'lahore' },
      user
    );
    await updateMehfilCoordinationKarkun({ _id: 'k1', name: 'Y', cityLocationId: 'multan' }, user);

    expect((await People.findOneAsync('k-multan'))?.karkunData?.cityLocationId).toBe('lahore');
    expect((await People.findOneAsync('k1'))?.karkunData?.cityLocationId).toBe('multan');
  });

  it('refuses someone who is not a current karkun', async () => {
    await seedLocations();
    await seedKarkun('k-deleted', 'lahore', { deletedAt: new Date() });

    expect(
      await errorCode(
        updateMehfilCoordinationKarkun({ _id: 'k-deleted', name: 'X', cityLocationId: 'lahore' }, user)
      )
    ).toBe('NOT_FOUND');
  });
});

describe('promoteMehfilCoordinationKarkun', () => {
  it('makes a visitor a karkun of a city', async () => {
    await seedLocations();
    await raw(People, { _id: 'v1', isVisitor: true, sharedData: { name: 'Visitor' } });

    await promoteMehfilCoordinationKarkun('v1', { cityLocationId: 'lahore' }, user);

    const person = await People.findOneAsync('v1');
    expect(person?.isKarkun).toBe(true);
    expect(person?.karkunData?.cityLocationId).toBe('lahore');
  });

  it('refuses someone who is already a karkun', async () => {
    await seedLocations();
    await raw(People, { _id: 'v1', isVisitor: true, sharedData: { name: 'Visitor' } });
    await seedKarkun('k1', 'lahore');

    expect(
      await errorCode(promoteMehfilCoordinationKarkun('k1', { cityLocationId: 'lahore' }, user))
    ).toBe('CONFLICT');
    expect((await People.findOneAsync('v1'))?.isKarkun).toBeFalsy();
  });
});

describe('deleteMehfilCoordinationKarkun', () => {
  it('deletes a karkun of any city, but not a non-karkun', async () => {
    await seedLocations();
    await seedKarkun('k-multan', 'multan');
    await seedKarkun('k1', 'lahore');
    await raw(People, { _id: 'visitor', isVisitor: true, sharedData: { name: 'Visitor' } });

    await deleteMehfilCoordinationKarkun('k1', user);
    await deleteMehfilCoordinationKarkun('k-multan', user);
    expect((await People.findOneAsync('k1'))?.deletedAt).toBeInstanceOf(Date);
    expect((await People.findOneAsync('k-multan'))?.deletedAt).toBeInstanceOf(Date);

    expect(await errorCode(deleteMehfilCoordinationKarkun('visitor', user))).toBe('NOT_FOUND');
    expect((await People.findOneAsync('visitor'))?.deletedAt).toBeUndefined();
  });
});
