import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  SecurityAreas,
  SecurityIncidentCategories,
} from 'meteor/idreesia-common/server/collections/security';

import {
  createSecurityDrill as create,
  raiseSecurityIncidentFromDrill as raise,
  searchSecurityDrills as search,
  updateSecurityDrill as update,
} from './drills';

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };

const values = (extra: Record<string, unknown> = {}) => ({
  drillType: 'evacuation',
  title: 'Hall evacuation',
  areaId: 'hall',
  conductedAt: new Date('2024-06-15T08:00:00Z'),
  participants: 120,
  durationMinutes: 9,
  outcome: 'needs-improvement',
  observations: 'The east exit was blocked.',
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await SecurityAreas.insertAsync({ _id: 'hall', name: 'Main Hall', isActive: true } as any);
  await SecurityIncidentCategories.insertAsync({
    _id: 'breach',
    name: 'Procedure breach',
    defaultSeverity: 'medium',
    isActive: true,
    systemKey: 'procedure-breach',
  } as any);
});

afterEach(() => {
  vi.useRealTimers();
});

describe('drills', () => {
  it('records a drill and checks what is given', async () => {
    const drill = await create(values(), user);
    expect(drill).toMatchObject({ drillNo: 'SEC-DRL-2024-0001', incidentIds: [], version: 1 });
    await expect(create(values({ drillType: 'party' }), user)).rejects.toThrow('kind of drill');
    await expect(create(values({ outcome: 'great' }), user)).rejects.toThrow('how the drill went');
    await expect(create(values({ participants: -1 }), user)).rejects.toThrow('participants');
    await expect(
      create(values({ conductedAt: new Date('2024-06-16T00:00:00Z') }), user)
    ).rejects.toThrow('once it has been held');

    await expect(update(drill!._id, 2, values(), user)).rejects.toThrow('changed by someone else');
    expect(await update(drill!._id, 1, values({ outcome: 'failed' }), user)).toMatchObject({
      outcome: 'failed',
      version: 2,
    });
    expect((await search({ outcome: 'failed' })).totalResults).toBe(1);
  });

  it('raises a problem as a procedure breach incident linked to the drill', async () => {
    const drill = await create(values(), user);
    const incident = await raise(drill!._id, { title: 'East exit blocked', severity: 'high' }, all, user);
    expect(incident).toMatchObject({
      title: 'SEC-DRL-2024-0001: East exit blocked',
      source: 'drill',
      sourceRefId: drill!._id,
      categoryId: 'breach',
      areaId: 'hall',
      description: 'The east exit was blocked.',
    });
    expect((await search({}))!.data[0].incidentIds).toEqual([incident!._id]);
  });
});
