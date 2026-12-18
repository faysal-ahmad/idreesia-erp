import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import {
  MehfilCoordinationTeamMembers as TeamMembers,
  MehfilCoordinationVisitLocations as VisitLocations,
  MehfilCoordinationVisits as Visits,
} from 'meteor/idreesia-common/server/collections/mehfil-coordination';

import { createVisitActionItem, setVisitActionItemStatus } from './visit-action-items';
import { searchMehfilCoordinationVisitTravellerKarkuns } from './karkun-pickers';
import { addVisitLocation, setVisitLocationNotes, setVisitLocationStatus } from './visit-locations';
import { seedVisitTestData, visitErrorCode as code, visitTestUser as user } from './visit-test-data';
import {
  cancelVisit,
  completeVisit,
  createVisit,
  deleteVisit,
  getVisitPhase,
  listVisitsInRange,
  reopenVisit,
  searchVisits,
  updateVisit,
  type VisitValues,
} from './visits';

const values = (extra: Partial<VisitValues> = {}): VisitValues => ({
  title: 'Lahore trip',
  startDate: '2026-06-10',
  endDate: '2026-06-12',
  travellers: [{ personId: 'k1', isLead: true }],
  ...extra,
});

const create = async (extra: Partial<VisitValues> = {}) =>
  (await createVisit(values(extra), user))!;
const addStop = async (visitId: string, locationId = 'm-lahore-1', visitDate = '2026-06-10') =>
  (await addVisitLocation(visitId, { locationId, visitDate }, user))!;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-06-11T08:00:00Z'));
  await seedVisitTestData();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('createVisit', () => {
  it('creates a planned visit', async () => {
    const visit = await create({ title: '  Lahore   trip ' });
    expect(visit).toMatchObject({
      title: 'Lahore trip',
      status: 'planned',
      version: 1,
      travellers: [{ personId: 'k1', isLead: true }],
      createdBy: 'u1',
    });
  });

  it('checks the title, dates and travellers', async () => {
    expect(await code(createVisit(values({ title: ' ' }), user))).toBe('BAD_USER_INPUT');
    expect(await code(createVisit(values({ startDate: '2026-02-30' }), user))).toBe('BAD_USER_INPUT');
    expect(await code(createVisit(values({ endDate: '2026-06-09' }), user))).toBe('BAD_USER_INPUT');
    expect(
      await code(createVisit(values({ travellers: [{ personId: 'k1' }, { personId: 'k1' }] }), user))
    ).toBe('BAD_USER_INPUT');
    for (const personId of ['left', 'visitor', 'nobody']) {
      expect(await code(createVisit(values({ travellers: [{ personId }] }), user))).toBe('NOT_FOUND');
    }
  });

  it('only takes team members as travellers', async () => {
    expect(await code(createVisit(values({ travellers: [{ personId: 'k3' }] }), user))).toBe(
      'BAD_USER_INPUT'
    );
    expect(await Visits.find({}).countAsync()).toBe(0);
  });
});

describe('searchMehfilCoordinationVisitTravellerKarkuns', () => {
  it('lists the team members who are still karkuns', async () => {
    const { data } = await searchMehfilCoordinationVisitTravellerKarkuns({});
    expect(data.map(person => person._id).sort()).toEqual(['k1', 'k2']);
  });

  it('leaves nothing behind when the audit entry fails', async () => {
    vi.spyOn(AuditLogs, 'insertAsync').mockRejectedValueOnce(new Error('boom'));
    await expect(create()).rejects.toThrow('boom');
    expect(await Visits.find({}).countAsync()).toBe(0);
  });
});

describe('updateVisit', () => {
  it('saves changes, clears emptied fields and refuses a stale version', async () => {
    const visit = await create({ purpose: 'Annual round' });
    const updated = await updateVisit(visit._id, 1, values({ title: 'New' }), user);
    expect(updated).toMatchObject({ title: 'New', version: 2 });
    expect(updated).not.toHaveProperty('purpose');
    expect(await code(updateVisit(visit._id, 1, values(), user))).toBe('CONFLICT');
  });

  it('keeps a traveller who has left the team since, but adds no one new from outside it', async () => {
    const visit = await create();
    await TeamMembers.removeAsync({ personId: 'k1' });

    const kept = await updateVisit(visit._id, 1, values({ title: 'Still on' }), user);
    expect(kept?.travellers).toEqual([{ personId: 'k1', isLead: true }]);

    const withOutsider = values({ travellers: [{ personId: 'k1' }, { personId: 'k3' }] });
    expect(await code(updateVisit(visit._id, 2, withOutsider, user))).toBe('BAD_USER_INPUT');
  });

  it('refuses dates that leave a location outside', async () => {
    const visit = await create();
    await addStop(visit._id, 'm-lahore-1', '2026-06-12');
    const change = (endDate: string) => updateVisit(visit._id, 1, values({ endDate }), user);
    expect(await code(change('2026-06-11'))).toBe('CONFLICT');
    expect(await code(change('2026-06-15'))).toBe('resolved');
  });

  it('keeps a traveller who has since left', async () => {
    const visit = await create();
    await People.updateAsync('k1', { $set: { deletedAt: new Date() } } as never);
    expect(await code(updateVisit(visit._id, 1, values(), user))).toBe('resolved');
  });
});

describe('completing, cancelling and reopening', () => {
  it('completes a started visit once every location is settled', async () => {
    const visit = await create();
    const first = await addStop(visit._id);
    const second = await addStop(visit._id, 'm-lahore-2', '2026-06-12');
    expect(await code(completeVisit(visit._id, user))).toBe('CONFLICT');
    await setVisitLocationStatus(first._id, 'visited', null, user);
    await setVisitLocationStatus(second._id, 'skipped', 'Road closed', user);
    expect(await completeVisit(visit._id, user)).toMatchObject({
      status: 'completed',
      completedBy: 'u1',
    });
    const current = await Visits.findOneAsync(visit._id);
    expect(await code(updateVisit(visit._id, current!.version, values(), user))).toBe('CONFLICT');

    const reopened = await reopenVisit(visit._id, user);
    expect(reopened!.status).toBe('planned');
    expect(reopened).not.toHaveProperty('completedAt');
  });

  it('does not complete a visit that has not started', async () => {
    const visit = await create({ startDate: '2026-06-12' });
    expect(await code(completeVisit(visit._id, user))).toBe('CONFLICT');
  });

  it('cancels with a reason, once its action items are settled', async () => {
    const visit = await create();
    const stop = await addStop(visit._id);
    const item = await createVisitActionItem(stop._id, { title: 'Send books' }, user);
    expect(await code(cancelVisit(visit._id, ' ', user))).toBe('BAD_USER_INPUT');
    expect(await code(cancelVisit(visit._id, 'Weather', user))).toBe('CONFLICT');
    await setVisitActionItemStatus(item!._id, 'cancelled', user);
    expect(await cancelVisit(visit._id, 'Weather', user)).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'Weather',
    });
    expect(await code(cancelVisit(visit._id, 'Again', user))).toBe('CONFLICT');
    expect(await code(setVisitLocationNotes(stop._id, 'Late', null, user))).toBe('CONFLICT');
  });
});

describe('deleteVisit', () => {
  it('deletes the visit with its locations', async () => {
    const visit = await create();
    await addStop(visit._id);
    expect(await deleteVisit(visit._id, user)).toBe(true);
    expect(await Visits.find({}).countAsync()).toBe(0);
    expect(await VisitLocations.find({}).countAsync()).toBe(0);
  });

  it('rolls the locations back when the visit can not be removed', async () => {
    const visit = await create();
    await addStop(visit._id);
    vi.spyOn(Visits, 'removeAsync').mockRejectedValueOnce(new Error('boom'));
    await expect(deleteVisit(visit._id, user)).rejects.toThrow('boom');
    expect(await VisitLocations.find({}).countAsync()).toBe(1);
  });

  it('keeps visits with notes or action items, and completed ones', async () => {
    const noted = await create();
    const stop = await addStop(noted._id);
    await setVisitLocationNotes(stop._id, 'Met the team', null, user);
    expect(await code(deleteVisit(noted._id, user))).toBe('CONFLICT');

    const itemised = await create();
    await createVisitActionItem((await addStop(itemised._id))._id, { title: 'A' }, user);
    expect(await code(deleteVisit(itemised._id, user))).toBe('CONFLICT');

    const done = await create();
    await completeVisit(done._id, user);
    expect(await code(deleteVisit(done._id, user))).toBe('CONFLICT');
  });
});

describe('finding visits', () => {
  const titles = async (filter: Parameters<typeof searchVisits>[0]) =>
    (await searchVisits(filter)).data.map(visit => visit.title);

  it('filters by phase and works it out from the dates', async () => {
    await create({ title: 'now' });
    await create({ title: 'past', startDate: '2026-06-01', endDate: '2026-06-10' });
    await create({ title: 'later', startDate: '2026-07-01', endDate: '2026-07-02' });
    await create({ title: 'soon', startDate: '2026-06-12' });
    const cancelled = await create({ title: 'off' });
    await cancelVisit(cancelled._id, 'No', user);

    expect(await titles({ phases: ['in-progress'] })).toEqual(['now']);
    expect(await titles({ phases: ['to-be-completed'] })).toEqual(['past']);
    // Planned visits come soonest first.
    expect(await titles({ phases: ['upcoming'] })).toEqual(['soon', 'later']);
    expect(await titles({ phases: ['cancelled'] })).toEqual(['off']);
    expect((await searchVisits()).totalResults).toBe(5);
    expect(await code(searchVisits({ phases: ['lost'] }))).toBe('BAD_USER_INPUT');
    expect(getVisitPhase({ status: 'planned', startDate: '2026-06-11', endDate: '2026-06-11' })).toBe(
      'in-progress'
    );
  });

  it('finds visits by city through its mehfils, and by traveller, text and dates', async () => {
    const lahore = await create({ title: 'L (a)' });
    await addStop(lahore._id, 'm-lahore-2');
    const multan = await create({ title: 'M', travellers: [{ personId: 'k2' }] });
    await addStop(multan._id, 'multan');

    expect(await titles({ locationId: 'lahore' })).toEqual(['L (a)']);
    expect(await titles({ locationId: 'm-lahore-1' })).toEqual([]);
    expect(await titles({ locationId: 'multan' })).toEqual(['M']);
    expect(await titles({ travellerId: 'k2' })).toEqual(['M']);
    expect(await titles({ text: '(a)' })).toEqual(['L (a)']);
    expect(await titles({ dateFrom: '2026-06-13' })).toEqual([]);
    expect((await titles({ dateFrom: '2026-06-12', dateTo: '2026-06-30' })).length).toBe(2);
  });

  it('lists every visit that touches the calendar range', async () => {
    await create({ title: 'across', startDate: '2026-06-29', endDate: '2026-07-02' });
    await create({ title: 'around', startDate: '2026-05-01', endDate: '2026-08-31' });
    await create({ title: 'before', startDate: '2026-06-01', endDate: '2026-06-30' });
    const found = await listVisitsInRange('2026-07-01', '2026-07-31');
    expect(found.map(visit => visit.title)).toEqual(['around', 'across']);
    expect(await code(listVisitsInRange('July', '2026-07-31'))).toBe('BAD_USER_INPUT');
  });
});
