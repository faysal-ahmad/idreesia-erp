import { describe, expect, it, vi } from 'vitest';

import { Users } from 'meteor/idreesia-common/server/collections/admin';
import {
  DiscussionMessages,
  DiscussionsWorkspaces,
} from 'meteor/idreesia-common/server/collections/discussions';

import {
  discussionsModule,
  findDiscussionsWorkspace,
  restoreDiscussionsWorkspace,
  syncDiscussionMessages,
} from './index';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const fileUrl = () => '/f';

const create = async (metadata?: Record<string, unknown>) =>
  (await discussionsModule.createWorkspace({ name: 'Team Plans', createdBy: 'u1', metadata }))
    .workspaceId;
const ref = (workspaceId: string) => ({ module: 'discussions', workspaceId });

describe('createWorkspace', () => {
  it('creates the workspace, with metadata only when given', async () => {
    expect(await findDiscussionsWorkspace(await create({ k: 1 }))).toMatchObject({
      name: 'Team Plans',
      metadata: { k: 1 },
      createdBy: 'u1',
      updatedBy: 'u1',
    });
    expect(await findDiscussionsWorkspace(await create())).not.toHaveProperty('metadata');
    expect(await findDiscussionsWorkspace('nope')).toBeNull();
  });
});

describe('archive and restore', () => {
  it('soft-deletes, refuses use while deleted, and comes back with its history', async () => {
    const workspaceId = await create();
    await discussionsModule.archiveWorkspace(ref(workspaceId), 'u2');
    expect(await findDiscussionsWorkspace(workspaceId)).toMatchObject({
      deletedAt: expect.any(Date),
      deletedBy: 'u2',
    });
    await expect(
      syncDiscussionMessages(workspaceId, { _id: 'u1' }, { fileUrl })
    ).rejects.toMatchObject({ extensions: { code: 'NOT_FOUND' } });

    expect(await restoreDiscussionsWorkspace(workspaceId, 'u9')).toEqual(ref(workspaceId));
    const workspace = await findDiscussionsWorkspace(workspaceId);
    expect(workspace?.deletedAt).toBeUndefined();
    expect(workspace?.updatedBy).toBe('u9');
    const { messages } = await syncDiscussionMessages(workspaceId, { _id: 'u1' }, { fileUrl });
    expect(messages.map(m => [m.text, m.isSystem])).toEqual([
      ['Discussions were turned off', true],
      ['Discussions were turned back on', true],
    ]);
  });

  it('repeating either changes nothing', async () => {
    const workspaceId = await create();
    await restoreDiscussionsWorkspace(workspaceId, 'u9');
    expect(await DiscussionMessages.find({}).countAsync()).toBe(0);
    await discussionsModule.archiveWorkspace(ref(workspaceId), 'u2');
    await discussionsModule.archiveWorkspace(ref(workspaceId), 'u3');
    expect((await findDiscussionsWorkspace(workspaceId))?.deletedBy).toBe('u2');
    expect(await DiscussionMessages.find({}).countAsync()).toBe(1);
  });

  it('leaves no notice when archiving fails', async () => {
    const workspaceId = await create();
    vi.spyOn(DiscussionsWorkspaces, 'updateAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(discussionsModule.archiveWorkspace(ref(workspaceId), 'u1')).rejects.toThrow('db down');
    expect(await DiscussionMessages.find({}).countAsync()).toBe(0);
  });

  it('throws NOT_FOUND for an unknown workspace', async () => {
    await expect(discussionsModule.archiveWorkspace(ref('nope'), 'u1')).rejects.toThrow('not found');
    await expect(restoreDiscussionsWorkspace('nope', 'u1')).rejects.toThrow('not found');
    await expect(discussionsModule.addUser(ref('nope'), 'u1')).rejects.toThrow('not found');
  });
});

describe('addUser and removeUser', () => {
  it('leave a notice naming the person', async () => {
    await Users.insertAsync({ _id: 'u2', profile: { name: 'Bilal' } } as any);
    const workspaceId = await create();
    await discussionsModule.addUser(ref(workspaceId), 'u2');
    await discussionsModule.removeUser(ref(workspaceId), 'u2');
    const { messages } = await syncDiscussionMessages(workspaceId, { _id: 'u1' }, { fileUrl });
    expect(messages.map(m => m.text)).toEqual(['Bilal was added', 'Bilal was removed']);
  });
});
