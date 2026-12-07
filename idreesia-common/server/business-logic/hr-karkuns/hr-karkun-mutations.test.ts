import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OrgLocations } from 'meteor/idreesia-common/server/collections/admin';
import { People } from 'meteor/idreesia-common/server/collections/common';
import {
  Duties,
  DutyDayAttendances,
  DutyDayOverrides,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';

import { getDutyPlanDays } from './duty-planning';
import { createHrKarkun, deleteHrKarkun, updateHrKarkun } from './hr-karkun-mutations';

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
  for (const [id, name] of [['multan', 'Multan'], ['lahore', 'Lahore']]) {
    await raw(OrgLocations, {
      _id: id,
      name,
      type: 'city',
      parentId: 'pakistan',
      allParentIds: ['pakistan'],
    });
  }
  await raw(OrgLocations, { _id: 'm1', name: 'Mehfil 1', type: 'mehfil', parentId: 'multan' });
  await raw(OrgLocations, { _id: 'm2', name: 'Mehfil 2', type: 'mehfil', parentId: 'lahore' });
};

describe('createHrKarkun', () => {
  it('adds a karkun of Multan, with a mehfil of Multan', async () => {
    await seedLocations();

    const id = await createHrKarkun({ name: 'Ali', mehfilLocationId: 'm1' }, user);

    const person = await People.findOneAsync(id);
    expect(person?.isKarkun).toBe(true);
    expect(person?.karkunData?.cityLocationId).toBe('multan');
    expect(person?.karkunData?.mehfilLocationId).toBe('m1');
  });

  it('refuses a mehfil or a city outside Multan', async () => {
    await seedLocations();

    expect(await errorCode(createHrKarkun({ name: 'Ali', mehfilLocationId: 'm2' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await errorCode(createHrKarkun({ name: 'Ali', mehfilLocationId: 'lahore' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await errorCode(createHrKarkun({ name: 'Ali', cityLocationId: 'lahore' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await People.find({}).countAsync()).toBe(0);
  });
});

describe('updateHrKarkun', () => {
  beforeEach(async () => {
    await seedLocations();
    await raw(People, {
      _id: 'k1',
      isKarkun: true,
      sharedData: { name: 'Ali' },
      karkunData: { cityLocationId: 'multan' },
    });
  });

  it('moves the karkun to a mehfil of Multan', async () => {
    await updateHrKarkun(
      { _id: 'k1', name: 'Ali', cityLocationId: 'multan', mehfilLocationId: 'm1' },
      user
    );
    expect((await People.findOneAsync('k1'))?.karkunData?.mehfilLocationId).toBe('m1');
  });

  it('refuses another city or one of its mehfils', async () => {
    await expect(
      updateHrKarkun({ _id: 'k1', name: 'Ali', cityLocationId: 'lahore' }, user)
    ).rejects.toThrow('Karkuns here belong to Multan.');
    await expect(
      updateHrKarkun(
        { _id: 'k1', name: 'Ali', cityLocationId: 'multan', mehfilLocationId: 'm2' },
        user
      )
    ).rejects.toThrow('Please select a mehfil of Multan.');
    expect((await People.findOneAsync('k1'))?.karkunData?.cityLocationId).toBe('multan');
  });
});

describe('deleteHrKarkun', () => {
  // 2024-01-10 is a Wednesday in Karachi.
  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2024-01-10T10:00:00Z'));

    for (const [id, name] of [['k1', 'Zaid'], ['k2', 'Ali']]) {
      await People.insertAsync({ _id: id, isKarkun: true, sharedData: { name } } as any);
    }
    await People.insertAsync({ _id: 'v1', isVisitor: true, sharedData: { name: 'V' } } as any);
    await Duties.insertAsync({ _id: 'd1', name: 'Gate' } as any);
    await DutyLocations.insertAsync({ _id: 'l1', dutyId: 'd1', name: 'Main' } as any);
    await DutyShifts.insertAsync({ _id: 'sh1', dutyId: 'd1', name: 'Morning' } as any);
    await Teams.insertAsync({
      _id: 't1',
      name: 'Team A',
      dutyId: 'd1',
      members: [{ karkunId: 'k1', isCoordinator: true }, { karkunId: 'k2' }],
    } as any);
    await DutyTeamAssignments.insertAsync({
      dutyId: 'd1',
      locationId: 'l1',
      shiftId: 'sh1',
      teamId: 't1',
      startDate: '2024-01-08',
    } as any);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('takes the karkun off their teams and future days, keeping past days', async () => {
    const key = { dutyId: 'd1', locationId: 'l1', shiftId: 'sh1' };
    await DutyDayOverrides.insertAsync({
      ...key,
      date: '2024-01-12',
      addedKarkunIds: ['k1'],
      absentKarkunIds: [],
    } as any);
    await DutyDayOverrides.insertAsync({
      ...key,
      date: '2024-01-13',
      addedKarkunIds: [],
      absentKarkunIds: ['k1', 'k2'],
    } as any);

    await deleteHrKarkun('k1', user);

    expect((await People.findOneAsync('k1'))?.deletedAt).toBeInstanceOf(Date);
    const team = await Teams.findOneAsync('t1');
    expect(team?.members).toEqual([{ karkunId: 'k2' }]);

    // The day left empty is gone; the other keeps the remaining karkun.
    const overrides = await DutyDayOverrides.find({}, { sort: { date: 1 } }).fetchAsync();
    expect(overrides.map(override => override.date)).toEqual(['2024-01-13']);
    expect(overrides[0].absentKarkunIds).toEqual(['k2']);

    // Mon-Wed were locked before the change and still have them.
    const records = (await DutyDayAttendances.find(
      {},
      { sort: { date: 1 } }
    ).fetchAsync()) as unknown as Array<{ date: string; karkuns: Array<{ karkunId: string }> }>;
    expect(records.map(record => record.date)).toEqual([
      '2024-01-08',
      '2024-01-09',
      '2024-01-10',
    ]);
    records.forEach(record => {
      expect(record.karkuns.map(karkun => karkun.karkunId)).toContain('k1');
    });

    const { days } = await getDutyPlanDays('d1', 'l1', '2024-01-11');
    days.forEach(day => {
      expect(day.slots[0].teamKarkuns.map(karkun => karkun.karkunId)).toEqual(['k2']);
      expect(day.slots[0].addedKarkuns).toEqual([]);
    });
  });

  it('refuses someone who is not a karkun, or is already deleted', async () => {
    expect(await errorCode(deleteHrKarkun('v1', user))).toBe('NOT_FOUND');
    await deleteHrKarkun('k2', user);
    expect(await errorCode(deleteHrKarkun('k2', user))).toBe('NOT_FOUND');
  });
});
