import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  createVisitActionItem,
  deleteVisitActionItem,
  isVisitActionItemOverdue,
  searchVisitActionItems,
  setVisitActionItemStatus,
  updateVisitActionItem,
} from './visit-action-items';
import { addVisitLocation, setVisitLocationStatus } from './visit-locations';
import { seedVisitTestData, visitErrorCode as code, visitTestUser as user } from './visit-test-data';
import { cancelVisit, completeVisit, createVisit } from './visits';

let visitId: string;
let lahoreStop: string;
let multanStop: string;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-06-11T08:00:00Z'));
  await seedVisitTestData();
  const visit = await createVisit(
    { title: 'Trip', startDate: '2026-06-10', endDate: '2026-06-12' },
    user
  );
  visitId = visit!._id;
  const stop = async (locationId: string) =>
    (await addVisitLocation(visitId, { locationId, visitDate: '2026-06-10' }, user))!._id;
  lahoreStop = await stop('m-lahore-1');
  multanStop = await stop('m-multan');
});

afterEach(() => vi.useRealTimers());

describe('visit action items', () => {
  it('creates and changes an item', async () => {
    const item = await createVisitActionItem(
      lahoreStop,
      { title: 'Send books', assigneeId: 'k1', dueDate: '2026-06-20' },
      user
    );
    expect(item).toMatchObject({ status: 'open', visitId, locationId: 'm-lahore-1' });
    const updated = await updateVisitActionItem(item!._id, { title: 'Send 10 books' }, user);
    expect(updated!.title).toBe('Send 10 books');
    expect(updated).not.toHaveProperty('assigneeId');
    expect(updated).not.toHaveProperty('dueDate');
    expect(await deleteVisitActionItem(item!._id, user)).toBe(true);
    expect(await code(deleteVisitActionItem(item!._id, user))).toBe('NOT_FOUND');
  });

  it('checks the title, assignee and due date', async () => {
    const create = (extra: object) =>
      code(createVisitActionItem(lahoreStop, { title: 'A', ...extra }, user));
    expect(await create({ title: '' })).toBe('BAD_USER_INPUT');
    expect(await create({ assigneeId: 'visitor' })).toBe('NOT_FOUND');
    expect(await create({ dueDate: 'soon' })).toBe('BAD_USER_INPUT');
    expect(await code(createVisitActionItem('nope', { title: 'A' }, user))).toBe('NOT_FOUND');
  });

  it('records who finished an item, and clears it when reopened', async () => {
    const item = await createVisitActionItem(lahoreStop, { title: 'A' }, user);
    expect(await setVisitActionItemStatus(item!._id, 'done', user)).toMatchObject({
      status: 'done',
      completedBy: 'u1',
    });
    expect(await setVisitActionItemStatus(item!._id, 'open', user)).not.toHaveProperty('completedBy');
    expect(await code(setVisitActionItemStatus(item!._id, 'lost', user))).toBe('BAD_USER_INPUT');
  });

  it('can still change after the visit is completed, but not once it is cancelled', async () => {
    const item = await createVisitActionItem(lahoreStop, { title: 'A' }, user);
    await setVisitLocationStatus(lahoreStop, 'visited', null, user);
    await setVisitLocationStatus(multanStop, 'visited', null, user);
    await completeVisit(visitId, user);
    expect(await code(setVisitActionItemStatus(item!._id, 'done', user))).toBe('resolved');

    const other = await createVisit(
      { title: 'Off', startDate: '2026-06-10', endDate: '2026-06-10' },
      user
    );
    const stop = await addVisitLocation(
      other!._id,
      { locationId: 'multan', visitDate: '2026-06-10' },
      user
    );
    await cancelVisit(other!._id, 'No', user);
    expect(await code(createVisitActionItem(stop!._id, { title: 'A' }, user))).toBe('CONFLICT');
  });

  it('lists by due date with undated items last, and filters', async () => {
    const create = async (stop: string, title: string, extra: object = {}) =>
      (await createVisitActionItem(stop, { title, ...extra }, user))!;
    await create(lahoreStop, 'undated');
    await create(lahoreStop, 'later', { dueDate: '2026-07-01', assigneeId: 'k1' });
    const late = await create(multanStop, 'late', { dueDate: '2026-06-10' });
    const done = await create(multanStop, 'late but done', { dueDate: '2026-06-09' });
    await setVisitActionItemStatus(done._id, 'done', user);

    const titles = async (filter: Parameters<typeof searchVisitActionItems>[0]) =>
      (await searchVisitActionItems(filter)).data.map(item => item.title);
    expect(await titles({})).toEqual(['late but done', 'late', 'later', 'undated']);
    expect(await titles({ overdue: true })).toEqual(['late']);
    expect(await titles({ overdue: true, statuses: ['done'] })).toEqual([]);
    expect(await titles({ locationId: 'lahore' })).toEqual(['later', 'undated']);
    expect(await titles({ assigneeId: 'k1' })).toEqual(['later']);
    expect(await titles({ pageIndex: '1', pageSize: '3' })).toEqual(['undated']);
    expect(isVisitActionItemOverdue(late)).toBe(true);
    // Due today is not overdue.
    expect(isVisitActionItemOverdue({ status: 'open', dueDate: '2026-06-11' })).toBe(false);
  });
});
