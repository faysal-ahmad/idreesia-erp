import { beforeEach, describe, expect, it, vi } from 'vitest';

const chat = vi.hoisted(() => ({
  listAllChatGroups: vi.fn(),
  getChatGroupFilesSize: vi.fn(),
}));
vi.mock('meteor/idreesia-common/server/chat', () => chat);

const { Committees, OrgLocations } = await import(
  'meteor/idreesia-common/server/collections/admin'
);
const { DiscussionsWorkspaces } = await import(
  'meteor/idreesia-common/server/collections/discussions'
);
const { getChatGroupsUsage, ChatGroupStatus } = await import('./chat-groups');

// Raw inserts skip the schemas' required audit fields, which don't matter here.
const raw = (collection: { rawCollection(): unknown }) => collection.rawCollection() as any;
const insertWorkspace = (values: Record<string, unknown>) =>
  raw(DiscussionsWorkspaces).insertOne(values);
const insertCommittee = (values: Record<string, unknown>) =>
  raw(Committees).insertOne(values);

beforeEach(async () => {
  vi.resetAllMocks();
  await raw(OrgLocations).insertOne({ _id: 'loc1', name: 'Multan' });
  await insertCommittee({
    _id: 'c1',
    name: 'Langar',
    locationId: 'loc1',
    discussionsWorkspaceId: 'w1',
  });
  await insertCommittee({ _id: 'c2', name: 'Security', locationId: 'loc1' });
  await insertWorkspace({ _id: 'w1', name: 'Langar', chatGroupId: 'g1' });
  await insertWorkspace({
    _id: 'w2',
    name: 'Security',
    chatGroupId: 'g2',
    metadata: { committeeId: 'c2' },
    deletedAt: new Date(),
  });
  await insertWorkspace({ _id: 'w3', name: 'Gone', chatGroupId: 'g-gone' });

  chat.listAllChatGroups.mockResolvedValue([
    { _id: 'g1', fname: 'discussions-langar-aaa', usersCount: 5, ts: '2026-01-02T00:00:00.000Z' },
    { _id: 'g2', name: 'discussions-security-bbb', usersCount: 3, archived: true },
    { _id: 'g3', name: 'discussions-other-ccc', usersCount: 2 },
  ]);
  chat.getChatGroupFilesSize.mockImplementation(async (roomId: string) => {
    if (roomId === 'g3') throw new Error('error-room-not-found');
    return roomId === 'g1' ? 3000 : 0;
  });
});

const byId = async () =>
  Object.fromEntries((await getChatGroupsUsage()).map(row => [row.chatGroupId, row]));

describe('getChatGroupsUsage', () => {
  it('matches an active group to its committee and location, with its data', async () => {
    const { g1 } = await byId();
    expect(g1).toEqual({
      chatGroupId: 'g1',
      name: 'discussions-langar-aaa',
      status: ChatGroupStatus.ACTIVE,
      archived: false,
      committeeId: 'c1',
      committeeName: 'Langar',
      locationName: 'Multan',
      memberCount: 5,
      createdAt: '2026-01-02T00:00:00.000Z',
      fileBytes: 3000,
    });
  });

  it('marks a turned-off workspace, finding its committee through the workspace', async () => {
    const { g2 } = await byId();
    expect(g2).toMatchObject({
      status: ChatGroupStatus.DISCUSSIONS_OFF,
      archived: true,
      committeeName: 'Security',
    });
  });

  it('keeps groups this ERP does not use, without the file size it cannot read', async () => {
    const { g3 } = await byId();
    expect(g3).toMatchObject({
      status: ChatGroupStatus.NOT_IN_ENVIRONMENT,
      committeeId: null,
      memberCount: 2,
      fileBytes: null,
    });
  });

  it('lists workspaces whose group is gone from the chat server', async () => {
    const rows = await getChatGroupsUsage();
    expect(rows).toHaveLength(4);
    expect(rows.find(row => row.chatGroupId === 'g-gone')).toMatchObject({
      name: 'Gone',
      status: ChatGroupStatus.MISSING_IN_CHAT,
      committeeId: null,
      memberCount: null,
    });
    expect(chat.getChatGroupFilesSize).not.toHaveBeenCalledWith('g-gone');
  });
});
