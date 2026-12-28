import { describe, expect, it, vi } from 'vitest';

import { Committees } from 'meteor/idreesia-common/server/collections/admin';
import {
  makeLockedUser,
  makeSuperAdmin,
  makeUser,
} from 'meteor/idreesia-common/server/test-utils/fixtures';

// The access decision is what is under test.
vi.mock('meteor/idreesia-common/server/business-logic/admin/committee', () => ({
  getCommitteeDiscussionsWorkspaceId: vi.fn((c: { _id: string }) => `ws-${c._id}`),
}));

import {
  getReaderDiscussionsWorkspaceId,
  getWriterDiscussionsWorkspaceId,
} from './access';

const seed = async (members: Array<{ karkunId: string; role?: string }>) => {
  await Committees.insertAsync({ _id: 'c1', name: 'C', members } as never);
};

const as = (personId: string | undefined, extra = {}) =>
  makeUser({ personId, ...extra });

const code = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (e) {
    return (e as { extensions?: { code?: string } }).extensions?.code ?? 'error';
  }
};

describe('getReaderDiscussionsWorkspaceId (the discussion file routes)', () => {
  it('lets coordinators, members, role-less members and observers read', async () => {
    await seed([
      { karkunId: 'p1', role: 'coordinator' },
      { karkunId: 'p2', role: 'member' },
      { karkunId: 'p3' },
      { karkunId: 'p4', role: 'observer' },
    ]);
    for (const p of ['p1', 'p2', 'p3', 'p4']) {
      expect(await getReaderDiscussionsWorkspaceId(as(p), 'c1')).toBe('ws-c1');
    }
  });

  it('refuses a guest: guests are not part of the discussion', async () => {
    await seed([{ karkunId: 'p1', role: 'guest' }]);
    expect(await code(getReaderDiscussionsWorkspaceId(as('p1'), 'c1'))).toBe('FORBIDDEN');
  });

  it('refuses a non-member, an unknown committee, and no user', async () => {
    await seed([{ karkunId: 'p1', role: 'member' }]);
    expect(await code(getReaderDiscussionsWorkspaceId(as('other'), 'c1'))).toBe('FORBIDDEN');
    expect(await code(getReaderDiscussionsWorkspaceId(as('p1'), 'missing'))).toBe('FORBIDDEN');
    expect(await code(getReaderDiscussionsWorkspaceId(undefined, 'c1'))).toBe('FORBIDDEN');
  });

  it('refuses a locked member and a user without a person record', async () => {
    await seed([{ karkunId: 'p1', role: 'coordinator' }]);
    expect(await code(getReaderDiscussionsWorkspaceId(makeLockedUser({ personId: 'p1' }), 'c1'))).toBe('FORBIDDEN');
    expect(await code(getReaderDiscussionsWorkspaceId(as(undefined), 'c1'))).toBe('FORBIDDEN');
  });

  it('treats a super-admin as a coordinator, a locked one as nobody', async () => {
    await seed([]);
    expect(await getReaderDiscussionsWorkspaceId(makeSuperAdmin(), 'c1')).toBe('ws-c1');
    expect(await code(getReaderDiscussionsWorkspaceId(makeSuperAdmin({ locked: true }), 'c1'))).toBe('FORBIDDEN');
  });
});

describe('getWriterDiscussionsWorkspaceId (the discussion file upload route)', () => {
  it('lets coordinators, members and role-less members upload', async () => {
    await seed([
      { karkunId: 'p1', role: 'coordinator' },
      { karkunId: 'p2', role: 'member' },
      { karkunId: 'p3' },
    ]);
    for (const p of ['p1', 'p2', 'p3']) {
      expect(await getWriterDiscussionsWorkspaceId(as(p), 'c1')).toBe('ws-c1');
    }
  });

  it('refuses an observer and a guest', async () => {
    await seed([
      { karkunId: 'p1', role: 'observer' },
      { karkunId: 'p2', role: 'guest' },
    ]);
    expect(await code(getWriterDiscussionsWorkspaceId(as('p1'), 'c1'))).toBe('FORBIDDEN');
    expect(await code(getWriterDiscussionsWorkspaceId(as('p2'), 'c1'))).toBe('FORBIDDEN');
  });

  it('refuses a non-member and no user', async () => {
    await seed([{ karkunId: 'p1', role: 'member' }]);
    expect(await code(getWriterDiscussionsWorkspaceId(as('other'), 'c1'))).toBe('FORBIDDEN');
    expect(await code(getWriterDiscussionsWorkspaceId(undefined, 'c1'))).toBe('FORBIDDEN');
  });
});
