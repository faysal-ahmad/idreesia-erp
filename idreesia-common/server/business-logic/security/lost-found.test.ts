import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityAreas,
  SecurityEvents,
  SecurityLostFoundItems,
} from 'meteor/idreesia-common/server/collections/security';

import {
  createSecurityLostFoundItem as create,
  disposeSecurityLostFoundItem as dispose,
  matchSecurityLostFoundItems as match,
  returnSecurityLostFoundItem as returnItem,
  searchSecurityLostFoundItems as search,
  searchSecurityLostFoundMatchCandidates as candidates,
  unmatchSecurityLostFoundItem as unmatch,
  updateSecurityLostFoundItem as update,
} from './lost-found';

const user = { _id: 'u1' };

const values = (extra: Record<string, unknown> = {}) => ({
  description: 'Black leather wallet',
  occurredAt: new Date('2024-06-15T08:30:00Z'),
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await SecurityAreas.insertAsync({ _id: 'gate', name: 'Main Gate', isActive: true } as any);
  await SecurityEvents.insertAsync({ _id: 'urs', name: 'Urs', eventDate: new Date() } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createSecurityLostFoundItem', () => {
  it('numbers entries per year and checks what is given', async () => {
    const lost = await create('lost', values({ eventId: 'urs', contactName: 'Ali' }), user);
    const found = await create('found', values({ areaId: 'gate', storedAt: 'Office' }), user);
    expect(lost).toMatchObject({ itemNo: 'SEC-LF-2024-0001', kind: 'lost', status: 'open', version: 1 });
    expect(found).toMatchObject({ itemNo: 'SEC-LF-2024-0002', storedAt: 'Office' });
    expect(await AuditLogs.find({ entityId: lost!._id }).countAsync()).toBe(1);

    await expect(create('stolen', values(), user)).rejects.toThrow('lost or found');
    await expect(create('lost', values({ description: ' ' }), user)).rejects.toThrow('describe');
    await expect(
      create('lost', values({ occurredAt: new Date('2024-06-16T00:00:00Z') }), user)
    ).rejects.toThrow('future');
    await expect(create('lost', values({ eventId: 'nope' }), user)).rejects.toThrow('event');
  });
});

describe('matching and returning', () => {
  it('matches a lost report with a found item and returns them together', async () => {
    const lost = await create('lost', values(), user);
    const found = await create('found', values(), user);
    const another = await create('lost', values(), user);

    await expect(match(lost!._id, another!._id, user)).rejects.toThrow('found one');
    expect((await candidates(lost!._id)).map(item => item._id)).toEqual([found!._id]);

    const matched = await match(lost!._id, found!._id, user);
    expect(matched).toMatchObject({ status: 'matched', matchedItemId: found!._id });
    expect(await SecurityLostFoundItems.findOneAsync(found!._id)).toMatchObject({
      status: 'matched',
      matchedItemId: lost!._id,
    });
    await expect(match(another!._id, found!._id, user)).rejects.toThrow('Only open items');
    await expect(dispose(found!._id, 'Gave away', user)).rejects.toThrow('Undo the match');

    await expect(returnItem(found!._id, { returnedToName: ' ' }, user)).rejects.toThrow('who');
    await returnItem(found!._id, { returnedToName: 'Ali', returnedToCnic: '35202-1234567-1' }, user);
    for (const _id of [lost!._id, found!._id]) {
      expect(await SecurityLostFoundItems.findOneAsync(_id)).toMatchObject({
        status: 'returned',
        returnedToName: 'Ali',
        returnedBy: 'u1',
      });
    }
    await expect(
      update(lost!._id, 3, values({ description: 'Brown wallet' }), user)
    ).rejects.toThrow('returned');
  });

  it('undoes a match', async () => {
    const lost = await create('lost', values(), user);
    const found = await create('found', values(), user);
    await match(lost!._id, found!._id, user);
    const open = await unmatch(found!._id, user);
    expect(open?.status).toBe('open');
    expect(open?.matchedItemId).toBeUndefined();
    expect((await SecurityLostFoundItems.findOneAsync(lost!._id))?.status).toBe('open');
    await expect(unmatch(found!._id, user)).rejects.toThrow('not matched');
  });

  it('disposes of an open item with a note', async () => {
    const found = await create('found', values(), user);
    await expect(dispose(found!._id, '', user)).rejects.toThrow('Say what');
    const disposed = await dispose(found!._id, 'Given to the langar after 30 days.', user);
    expect(disposed).toMatchObject({ status: 'disposed', disposedBy: 'u1' });
    await expect(returnItem(found!._id, { returnedToName: 'Ali' }, user)).rejects.toThrow(
      'can no longer be returned'
    );
  });
});

describe('updateSecurityLostFoundItem', () => {
  it('needs the current version', async () => {
    const lost = await create('lost', values(), user);
    await expect(update(lost!._id, 9, values(), user)).rejects.toThrow('changed by someone else');
    const changed = await update(lost!._id, 1, values({ description: 'Brown wallet' }), user);
    expect(changed).toMatchObject({ description: 'Brown wallet', version: 2 });
  });
});

describe('searchSecurityLostFoundItems', () => {
  it('filters by kind, status, event and text', async () => {
    await create('lost', values({ eventId: 'urs' }), user);
    const found = await create('found', values({ description: 'Blue umbrella' }), user);
    await dispose(found!._id, 'Gone', user);
    expect((await search({ kind: 'lost' })).totalResults).toBe(1);
    expect((await search({ statuses: ['open'] })).totalResults).toBe(1);
    expect((await search({ eventId: 'urs' })).totalResults).toBe(1);
    expect((await search({ text: 'umbrella' })).data.map(item => item._id)).toEqual([found!._id]);
    expect((await search({ text: 'SEC-LF-2024-0001' })).totalResults).toBe(1);
  });
});
