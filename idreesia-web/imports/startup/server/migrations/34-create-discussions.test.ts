import { expect, it, vi } from 'vitest';

import { Committees, UserGroups, Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  DiscussionMessages,
  DiscussionsWorkspaces,
} from 'meteor/idreesia-common/server/collections/discussions';

const { migrations } = vi.hoisted(() => ({
  migrations: [] as Array<{ version: number; up: () => Promise<void> }>,
}));
vi.mock('meteor/quave:migrations', () => ({
  Migrations: { add: (m: (typeof migrations)[number]) => migrations.push(m) },
}));

import './34-create-discussions';

const insert = (collection: { rawCollection(): unknown }, doc: Record<string, unknown>) =>
  (collection.rawCollection() as { insertOne(d: unknown): Promise<unknown> }).insertOne(doc);

it('removes what linked to Rocket.Chat, and only that; can be repeated', async () => {
  const users = Users.rawCollection();
  await insert(Users, {
    _id: 'u1',
    username: 'ali',
    chatUserId: 'x',
    chatAuthToken: 'y',
    permissions: ['admin-view-chat-groups', 'admin-view-users-and-groups'],
  });
  await insert(UserGroups, { _id: 'g1', permissions: ['admin-view-chat-groups'] });
  await insert(Committees, { _id: 'c1', permissions: ['admin-view-chat-groups', 'other'] });
  await insert(DiscussionsWorkspaces, { _id: 'w1', name: 'W', chatGroupId: 'r1' });
  await users.createIndex({ chatUserId: 1 }, { sparse: true });

  await migrations[0].up();
  await migrations[0].up();

  expect(await Users.findOneAsync('u1')).toEqual({
    _id: 'u1',
    username: 'ali',
    permissions: ['admin-view-users-and-groups'],
  });
  expect((await UserGroups.findOneAsync('g1'))?.permissions).toEqual([]);
  expect((await Committees.findOneAsync('c1') as any)?.permissions).toEqual(['other']);
  expect(await DiscussionsWorkspaces.findOneAsync('w1')).toEqual({ _id: 'w1', name: 'W' });
  expect((await users.indexes()).some(i => 'chatUserId' in i.key)).toBe(false);
  expect(await DiscussionMessages.rawCollection().indexes()).toHaveLength(7);
});
