import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  MehfilCoordinationVisitActionItems as ActionItems,
  MehfilCoordinationVisitLocations as VisitLocations,
  MehfilCoordinationVisits as Visits,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { createVisitActionItem } from './visit-action-items';
import {
  addVisitLocation,
  removeVisitLocation,
  setVisitLocationNotes,
  setVisitLocationStatus,
  setVisitPersonMet,
  updateVisitLocation,
  type VisitLocationValues,
} from './visit-locations';
import { seedVisitTestData, visitErrorCode as code, visitTestUser as user } from './visit-test-data';
import { completeVisit, createVisit } from './visits';

let visitId: string;

const values = (extra: Partial<VisitLocationValues> = {}): VisitLocationValues => ({
  locationId: 'm-lahore-1',
  visitDate: '2026-06-10',
  visitTime: '17:30',
  personIds: ['k1'],
  ...extra,
});
const add = async (extra: Partial<VisitLocationValues> = {}) =>
  (await addVisitLocation(visitId, values(extra), user))!;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-06-11T08:00:00Z'));
  await seedVisitTestData();
  const visit = await createVisit(
    { title: 'Trip', startDate: '2026-06-10', endDate: '2026-06-12' },
    user
  );
  visitId = visit!._id;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('addVisitLocation', () => {
  it('adds cities and mehfils', async () => {
    expect(await add()).toMatchObject({
      status: 'planned',
      people: [{ personId: 'k1' }],
      visitTime: '17:30',
    });
    expect(await add({ locationId: 'multan' })).toMatchObject({ locationId: 'multan' });
  });

  it('checks the place, date, time, people and duplicates', async () => {
    await add();
    expect(await code(add({ locationId: 'pakistan' }))).toBe('BAD_USER_INPUT');
    expect(await code(add({ locationId: 'nowhere' }))).toBe('BAD_USER_INPUT');
    expect(await code(add({ visitDate: '2026-06-13' }))).toBe('BAD_USER_INPUT');
    expect(await code(add({ locationId: 'multan', visitTime: '25:00' }))).toBe('BAD_USER_INPUT');
    expect(await code(add({ locationId: 'multan', personIds: ['visitor'] }))).toBe('NOT_FOUND');
    expect(await code(add())).toBe('CONFLICT');
    expect(await code(add({ visitDate: '2026-06-11' }))).toBe('resolved');
  });

  it('adds nothing when the visit can not be updated', async () => {
    vi.spyOn(Visits, 'updateAsync').mockRejectedValueOnce(new Error('boom'));
    await expect(add()).rejects.toThrow('boom');
    expect(await VisitLocations.find({}).countAsync()).toBe(0);
  });
});

describe('updateVisitLocation', () => {
  it('keeps who was met, and refuses a stale version', async () => {
    const stop = await add();
    const met = await setVisitPersonMet(stop._id, 'k1', true, user);
    const updated = await updateVisitLocation(
      stop._id,
      met!.version,
      values({ personIds: ['k2', 'k1'], visitTime: null }),
      user
    );
    expect(updated!.people).toEqual([{ personId: 'k2' }, { personId: 'k1', met: true }]);
    expect(updated).not.toHaveProperty('visitTime');
    expect(await code(updateVisitLocation(stop._id, stop.version, values(), user))).toBe('CONFLICT');
  });

  it('moves the action items along when a planned location is replaced', async () => {
    const stop = await add();
    const item = await createVisitActionItem(stop._id, { title: 'A' }, user);
    await updateVisitLocation(stop._id, stop.version, values({ locationId: 'm-lahore-2' }), user);
    expect((await ActionItems.findOneAsync(item!._id))!.locationId).toBe('m-lahore-2');
  });

  it('does not move a visited location to the future or another place', async () => {
    const stop = await add();
    const visited = await setVisitLocationStatus(stop._id, 'visited', null, user);
    const change = (extra: Partial<VisitLocationValues>) =>
      updateVisitLocation(stop._id, visited!.version, values(extra), user);
    expect(await code(change({ visitDate: '2026-06-12' }))).toBe('CONFLICT');
    expect(await code(change({ locationId: 'multan' }))).toBe('CONFLICT');
    expect(await code(change({ visitDate: '2026-06-11' }))).toBe('resolved');
  });
});

describe('recording a visit', () => {
  it('marks a location visited from its date, and skipped with a reason', async () => {
    const today = await add();
    const tomorrow = await add({ visitDate: '2026-06-12' });
    expect(await code(setVisitLocationStatus(tomorrow._id, 'visited', null, user))).toBe('CONFLICT');
    expect(await code(setVisitLocationStatus(today._id, 'lost', null, user))).toBe('BAD_USER_INPUT');
    expect(await code(setVisitLocationStatus(today._id, 'skipped', '', user))).toBe('BAD_USER_INPUT');
    expect(await setVisitLocationStatus(today._id, 'skipped', 'Rain', user)).toMatchObject({
      status: 'skipped',
      skipReason: 'Rain',
    });
    expect(await setVisitLocationStatus(today._id, 'visited', null, user)).not.toHaveProperty(
      'skipReason'
    );
  });

  it('records and clears who was met', async () => {
    const stop = await add();
    expect((await setVisitPersonMet(stop._id, 'k1', false, user))!.people).toEqual([
      { personId: 'k1', met: false },
    ]);
    expect((await setVisitPersonMet(stop._id, 'k1', null, user))!.people).toEqual([
      { personId: 'k1' },
    ]);
    expect(await code(setVisitPersonMet(stop._id, 'k2', true, user))).toBe('NOT_FOUND');
  });

  it('does not let two writers overwrite each other, but allows other changes in between', async () => {
    const stop = await add();
    const saved = await setVisitLocationNotes(stop._id, ' First ', null, user);
    expect(saved).toMatchObject({ notes: 'First', notesUpdatedBy: 'u1' });
    expect(await code(setVisitLocationNotes(stop._id, 'Other', null, user))).toBe('CONFLICT');

    await setVisitPersonMet(stop._id, 'k1', true, user);
    const base = String(saved!.notesUpdatedAt!.getTime());
    vi.setSystemTime(new Date('2026-06-11T09:00:00Z'));
    const cleared = await setVisitLocationNotes(stop._id, '  ', base, user);
    expect(cleared).not.toHaveProperty('notes');
  });

  it('allows notes and people, but not plan changes, on a completed visit', async () => {
    const stop = await add();
    await setVisitLocationStatus(stop._id, 'visited', null, user);
    await completeVisit(visitId, user);
    expect(await code(add({ locationId: 'multan' }))).toBe('CONFLICT');
    expect(await code(setVisitLocationStatus(stop._id, 'planned', null, user))).toBe('CONFLICT');
    expect(await code(setVisitLocationNotes(stop._id, 'Notes', null, user))).toBe('resolved');
    expect(await code(setVisitPersonMet(stop._id, 'k1', true, user))).toBe('resolved');
    const { version } = (await VisitLocations.findOneAsync(stop._id))!;
    const change = (extra: Partial<VisitLocationValues>) =>
      updateVisitLocation(stop._id, version, values(extra), user);
    expect(await code(change({ visitDate: '2026-06-11' }))).toBe('CONFLICT');
    expect(await code(change({ personIds: ['k1', 'k2'] }))).toBe('resolved');
  });
});

describe('removeVisitLocation', () => {
  it('removes only locations with nothing recorded', async () => {
    const empty = await add();
    expect(await removeVisitLocation(empty._id, user)).toBe(true);
    const noted = await add();
    await setVisitLocationNotes(noted._id, 'Notes', null, user);
    expect(await code(removeVisitLocation(noted._id, user))).toBe('CONFLICT');
    const itemised = await add({ locationId: 'multan' });
    await createVisitActionItem(itemised._id, { title: 'A' }, user);
    expect(await code(removeVisitLocation(itemised._id, user))).toBe('CONFLICT');
  });
});
