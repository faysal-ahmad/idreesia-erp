import { describe, expect, it, vi } from 'vitest';

import {
  Duties,
  DutyDayAttendances,
  DutyDayOverrides,
  DutyLocations,
  DutyShifts,
  DutyTeamAssignments,
  KarkunAudits,
  KarkunDocumentAssignments,
  KarkunInductionTemplates,
  KarkunNcrs,
  Teams,
} from 'meteor/idreesia-common/server/collections/hr';
import { VisitorStays } from 'meteor/idreesia-common/server/collections/security';

import {
  createDutyLocation,
  createDutyShift,
  getDutyLocationUses,
  getDutyShiftUses,
  getDutyUses,
  removeDutyLocation,
  removeDutyShift,
  removeMsDuty,
  updateDutyLocation,
  updateDutyShift,
} from './duty-setup';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

type Doc = Record<string, unknown>;

// Raw inserts: only the fields the checks look at.
const raw = (collection: { rawCollection(): unknown }, doc: Doc) =>
  (collection.rawCollection() as { insertOne(d: Doc): Promise<unknown> }).insertOne(doc);

const user = { _id: 'u1' };

const seedDuties = async () => {
  await raw(Duties, { _id: 'd1', name: 'Gate', isMehfilDuty: false });
  await raw(Duties, { _id: 'd2', name: 'Langar', isMehfilDuty: false });
  await raw(Duties, { _id: 'md', name: 'Mehfil duty', isMehfilDuty: true });
};

const errorCode = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
  return 'resolved';
};

describe('removeMsDuty', () => {
  it('deletes a duty nothing refers to', async () => {
    await seedDuties();
    await removeMsDuty('d1');
    expect(await Duties.findOneAsync('d1')).toBeUndefined();
  });

  it('refuses a mehfil duty or an unknown one', async () => {
    await seedDuties();
    expect(await errorCode(removeMsDuty('md'))).toBe('NOT_FOUND');
    expect(await errorCode(removeMsDuty('missing'))).toBe('NOT_FOUND');
    expect(await Duties.findOneAsync('md')).toBeDefined();
  });

  it.each<[string, { rawCollection(): unknown }, Doc]>([
    ['shifts', DutyShifts, { dutyId: 'd1' }],
    ['locations', DutyLocations, { dutyId: 'd1' }],
    ['teams', Teams, { dutyId: 'd1' }],
    ['team assignments', DutyTeamAssignments, { dutyId: 'd1' }],
    ['day plans', DutyDayOverrides, { dutyId: 'd1' }],
    ['attendance records', DutyDayAttendances, { dutyId: 'd1' }],
    ['karkun documents', KarkunDocumentAssignments, { targetType: 'duty', targetId: 'd1' }],
    ['induction templates', KarkunInductionTemplates, { dutyIds: ['d2', 'd1'] }],
    ['audits', KarkunAudits, { dutyIds: ['d1'] }],
    ['NCRs', KarkunNcrs, { dutyId: 'd1' }],
    ['visitor stays', VisitorStays, { dutyId: 'd1' }],
  ])('refuses while it has %s', async (label, collection, doc) => {
    await seedDuties();
    await raw(collection, { _id: 'x1', ...doc });

    expect(await getDutyUses('d1')).toEqual([label]);
    expect(await getDutyUses('d2')).toEqual(label === 'induction templates' ? [label] : []);
    await expect(removeMsDuty('d1')).rejects.toThrow(
      `This duty cannot be deleted while it has ${label}.`
    );
    expect(await Duties.findOneAsync('d1')).toBeDefined();
  });

  it('ignores a document assigned to a team with the same id', async () => {
    await seedDuties();
    await raw(KarkunDocumentAssignments, { _id: 'a1', targetType: 'team', targetId: 'd1' });
    expect(await getDutyUses('d1')).toEqual([]);
  });

  it('lists every use in the message', async () => {
    await seedDuties();
    await raw(DutyShifts, { _id: 'sh1', dutyId: 'd1' });
    await raw(DutyLocations, { _id: 'l1', dutyId: 'd1' });
    await raw(Teams, { _id: 't1', dutyId: 'd1' });
    await expect(removeMsDuty('d1')).rejects.toThrow(
      'This duty cannot be deleted while it has shifts, locations and teams. Remove them first.'
    );
  });
});

describe('duty shifts', () => {
  it('are created on a duty of this module only', async () => {
    await seedDuties();
    const id = await createDutyShift({ name: 'Morning', urduName: 'صبح', dutyId: 'd1' }, user);
    expect(await DutyShifts.findOneAsync(id)).toMatchObject({
      name: 'Morning',
      urduName: 'صبح',
      dutyId: 'd1',
      createdBy: 'u1',
    });

    expect(await errorCode(createDutyShift({ name: 'X', dutyId: 'md' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await errorCode(createDutyShift({ name: 'X', dutyId: 'missing' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await DutyShifts.find({}).countAsync()).toBe(1);
  });

  it('move to another duty only while nothing refers to them', async () => {
    await seedDuties();
    await raw(DutyShifts, { _id: 'sh1', dutyId: 'd1', name: 'Morning' });

    await updateDutyShift('sh1', { name: 'Early', dutyId: 'd2' }, user);
    expect(await DutyShifts.findOneAsync('sh1')).toMatchObject({ name: 'Early', dutyId: 'd2' });

    await raw(DutyDayAttendances, { _id: 'r1', dutyId: 'd2', shiftId: 'sh1' });
    await expect(updateDutyShift('sh1', { name: 'Early', dutyId: 'd1' }, user)).rejects.toThrow(
      'This shift cannot be moved to another duty while it has attendance records.'
    );
    // Other changes are still fine.
    await updateDutyShift('sh1', { name: 'Dawn', dutyId: 'd2' }, user);
    expect(await DutyShifts.findOneAsync('sh1')).toMatchObject({ name: 'Dawn', dutyId: 'd2' });
  });

  it('cannot move to a mehfil duty, and must exist', async () => {
    await seedDuties();
    await raw(DutyShifts, { _id: 'sh1', dutyId: 'd1', name: 'Morning' });
    expect(await errorCode(updateDutyShift('sh1', { name: 'M', dutyId: 'md' }, user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await errorCode(updateDutyShift('nope', { name: 'M', dutyId: 'd1' }, user))).toBe(
      'NOT_FOUND'
    );
  });

  it.each<[string, { rawCollection(): unknown }]>([
    ['team assignments', DutyTeamAssignments],
    ['day plans', DutyDayOverrides],
    ['attendance records', DutyDayAttendances],
    ['visitor stays', VisitorStays],
  ])('are not deleted while they have %s', async (label, collection) => {
    await seedDuties();
    await raw(DutyShifts, { _id: 'sh1', dutyId: 'd1', name: 'Morning' });
    await raw(collection, { _id: 'x1', shiftId: 'sh1' });

    expect(await getDutyShiftUses('sh1')).toEqual([label]);
    expect(await errorCode(removeDutyShift('sh1'))).toBe('CONFLICT');
    expect(await DutyShifts.findOneAsync('sh1')).toBeDefined();
  });

  it('are deleted when unused', async () => {
    await seedDuties();
    await raw(DutyShifts, { _id: 'sh1', dutyId: 'd1', name: 'Morning' });
    await removeDutyShift('sh1');
    expect(await DutyShifts.findOneAsync('sh1')).toBeUndefined();
  });
});

describe('duty locations', () => {
  it('are created on a duty of this module only', async () => {
    await seedDuties();
    const id = await createDutyLocation({ name: 'Main', dutyId: 'd1' }, user);
    expect(await DutyLocations.findOneAsync(id)).toMatchObject({ name: 'Main', dutyId: 'd1' });
    expect(await errorCode(createDutyLocation({ name: 'X', dutyId: 'md' }, user))).toBe(
      'BAD_USER_INPUT'
    );
  });

  it('keep coordinates, and a geofence only with them', async () => {
    await seedDuties();
    const id = await createDutyLocation(
      { name: 'Main', dutyId: 'd1', latitude: 31.5, longitude: 74.3, attendanceGeofenceMeters: 100 },
      user
    );
    expect(await DutyLocations.findOneAsync(id)).toMatchObject({
      latitude: 31.5,
      longitude: 74.3,
      attendanceGeofenceMeters: 100,
    });

    // Clearing the coordinates clears the geofence too.
    await updateDutyLocation(
      id,
      { name: 'Main', dutyId: 'd1', latitude: null, longitude: null, attendanceGeofenceMeters: 100 },
      user
    );
    const cleared = (await DutyLocations.findOneAsync(id)) as Doc;
    expect(cleared.latitude).toBeUndefined();
    expect(cleared.longitude).toBeUndefined();
    expect(cleared.attendanceGeofenceMeters).toBeUndefined();
  });

  it('refuse an unknown geofence or half a location', async () => {
    await seedDuties();
    expect(
      await errorCode(
        createDutyLocation(
          { name: 'X', dutyId: 'd1', latitude: 31.5, longitude: 74.3, attendanceGeofenceMeters: 75 },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(
      await errorCode(createDutyLocation({ name: 'X', dutyId: 'd1', latitude: 31.5 }, user))
    ).toBe('BAD_USER_INPUT');
  });

  it('move to another duty only while nothing refers to them', async () => {
    await seedDuties();
    await raw(DutyLocations, { _id: 'l1', dutyId: 'd1', name: 'Main' });
    await raw(DutyTeamAssignments, { _id: 'a1', dutyId: 'd1', locationId: 'l1', shiftId: 's' });

    await expect(updateDutyLocation('l1', { name: 'Main', dutyId: 'd2' }, user)).rejects.toThrow(
      'This location cannot be moved to another duty while it has team assignments.'
    );
    await updateDutyLocation('l1', { name: 'North', dutyId: 'd1' }, user);
    expect(await DutyLocations.findOneAsync('l1')).toMatchObject({ name: 'North', dutyId: 'd1' });
  });

  it.each<[string, { rawCollection(): unknown }]>([
    ['team assignments', DutyTeamAssignments],
    ['day plans', DutyDayOverrides],
    ['attendance records', DutyDayAttendances],
    ['NCRs', KarkunNcrs],
  ])('are not deleted while they have %s', async (label, collection) => {
    await seedDuties();
    await raw(DutyLocations, { _id: 'l1', dutyId: 'd1', name: 'Main' });
    await raw(collection, { _id: 'x1', locationId: 'l1' });

    expect(await getDutyLocationUses('l1')).toEqual([label]);
    expect(await errorCode(removeDutyLocation('l1'))).toBe('CONFLICT');
    expect(await DutyLocations.findOneAsync('l1')).toBeDefined();
  });

  it('are deleted when unused', async () => {
    await seedDuties();
    await raw(DutyLocations, { _id: 'l1', dutyId: 'd1', name: 'Main' });
    await removeDutyLocation('l1');
    expect(await DutyLocations.findOneAsync('l1')).toBeUndefined();
  });
});
