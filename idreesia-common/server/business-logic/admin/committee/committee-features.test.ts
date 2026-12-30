import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { OrgLocations, Users } from 'meteor/idreesia-common/server/collections/admin';
import Notifications from 'meteor/idreesia-common/server/collections/common/notifications';
import {
  DiscussionMessages,
  DiscussionsWorkspaces,
} from 'meteor/idreesia-common/server/collections/discussions';
import { DmsDocuments, DmsFolders, DmsWorkspaces } from 'meteor/idreesia-common/server/collections/dms';
import Committees from 'meteor/idreesia-common/server/collections/admin/committees';
import {
  MeetingActionItems,
  Meetings,
  MeetingsWorkspaces,
} from 'meteor/idreesia-common/server/collections/meetings';
import { Polls, PollsWorkspaces } from 'meteor/idreesia-common/server/collections/polls';
import {
  ProjectTasks,
  Projects,
  ProjectsWorkspaces,
} from 'meteor/idreesia-common/server/collections/projects';
import { sendDiscussionMessage } from 'meteor/idreesia-common/server/business-logic/discussions';
import { createNotifier } from 'meteor/idreesia-common/server/headless';

import { createCommittee } from './committee-create';
import {
  disableCommitteeFeature,
  enableCommitteeFeature,
  runMemberHooks,
} from './committee-features';
import {
  getCommitteeDiscussionMembers,
  getCommitteeDiscussionsWorkspaceId,
  getMyDiscussionUnreadCounts,
  markCommitteeDiscussionRead,
} from './discussions';
import { getCommitteeMeetingsWorkspaceId } from './meetings';
import { getCommitteeMemberAccess } from './member-access';
import { removeCommitteeMember, setCommitteeMemberRole } from './members';
import {
  getMyNotificationCounts,
  getMyNotifications,
  markMyNotificationsRead,
} from './notifications';
import type { CommitteeDoc } from './types';

// The security-server barrel loads native image libraries.
vi.mock('meteor/idreesia-common/server/business-logic/security/security-server', () => ({}));
vi.mock(
  'meteor/idreesia-common/server/business-logic/security/security-server/profile-search',
  () => ({ getSecurityServerProfiles: vi.fn() })
);
vi.mock(
  'meteor/idreesia-common/server/business-logic/security/security-server/alert-search',
  () => ({ getSecurityServerAlerts: vi.fn() })
);
vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);

const rejectsWith = async (promise: Promise<unknown>, code: string) => {
  await expect(promise).rejects.toMatchObject({ extensions: { code } });
};

let committeeId: string;
const committee = async () =>
  (await Committees.findOneAsync(committeeId)) as unknown as CommitteeDoc & Record<string, any>;

beforeEach(async () => {
  vi.clearAllMocks();
  committeeId = await Committees.insertAsync({
    name: 'Finance',
    members: [{ karkunId: 'p1' }],
    features: [],
  } as any);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('enable / disable committee features', () => {
  it('rejects unknown features and missing committees', async () => {
    await rejectsWith(enableCommitteeFeature(committeeId, 'teleport', 'u1'), 'BAD_USER_INPUT');
    await rejectsWith(enableCommitteeFeature('nope', 'meetings', 'u1'), 'NOT_FOUND');
    await rejectsWith(disableCommitteeFeature('nope', 'meetings', 'u1'), 'NOT_FOUND');
    await rejectsWith(disableCommitteeFeature(committeeId, 'teleport', 'u1'), 'BAD_USER_INPUT');
  });

  it.each([
    ['meetings', MeetingsWorkspaces, 'meetingsWorkspaceId'],
    ['polls', PollsWorkspaces, 'pollsWorkspaceId'],
    ['projects', ProjectsWorkspaces, 'projectsWorkspaceId'],
    ['documents', DmsWorkspaces, 'dmsWorkspaceId'],
  ] as const)('%s: creates a workspace named after the committee, records audit fields', async (key, collection, field) => {
    await enableCommitteeFeature(committeeId, key, 'u1');
    const c = await committee();
    expect(c.features).toEqual([key]);
    expect(c.updatedBy).toBe('u1');
    const workspace = (await (collection as any).findOneAsync(c[field])) as any;
    expect(workspace.name).toContain('Finance');
    expect(workspace.metadata).toEqual({ committeeId });
    expect(workspace.deletedAt).toBeUndefined();
  });

  it('enabling twice keeps one feature entry and one workspace', async () => {
    await enableCommitteeFeature(committeeId, 'meetings', 'u1');
    await enableCommitteeFeature(committeeId, 'meetings', 'u1');
    expect((await committee()).features).toEqual(['meetings']);
    expect(await MeetingsWorkspaces.find({}).countAsync()).toBe(1);
  });

  it('disabling archives the workspace; re-enabling restores the same one', async () => {
    await enableCommitteeFeature(committeeId, 'meetings', 'u1');
    const { meetingsWorkspaceId } = await committee();
    await disableCommitteeFeature(committeeId, 'meetings', 'u2');
    const afterDisable = await committee();
    expect(afterDisable.features).toEqual([]);
    expect(afterDisable.meetingsWorkspaceId).toBe(meetingsWorkspaceId);
    expect(afterDisable.updatedBy).toBe('u2');
    expect(((await MeetingsWorkspaces.findOneAsync(meetingsWorkspaceId)) as any).deletedAt).toBeInstanceOf(Date);

    await enableCommitteeFeature(committeeId, 'meetings', 'u1');
    const afterEnable = await committee();
    expect(afterEnable.meetingsWorkspaceId).toBe(meetingsWorkspaceId);
    expect(((await MeetingsWorkspaces.findOneAsync(meetingsWorkspaceId)) as any).deletedAt).toBeUndefined();
    expect(await MeetingsWorkspaces.find({}).countAsync()).toBe(1);
  });

  it('creates a new workspace when the remembered one was purged', async () => {
    await enableCommitteeFeature(committeeId, 'polls', 'u1');
    const first = (await committee()).pollsWorkspaceId;
    await disableCommitteeFeature(committeeId, 'polls', 'u1');
    await PollsWorkspaces.removeAsync(first!);
    await enableCommitteeFeature(committeeId, 'polls', 'u1');
    expect((await committee()).pollsWorkspaceId).not.toBe(first);
  });

  it('disabling a feature that was never enabled is harmless', async () => {
    await expect(disableCommitteeFeature(committeeId, 'projects', 'u1')).resolves.toBe(true);
    expect((await committee()).features).toEqual([]);
  });

  it('features without outside setup just toggle', async () => {
    for (const key of ['members', 'night-stay-report', 'monitoring-alerts', 'monitoring-profiles']) {
      await enableCommitteeFeature(committeeId, key, 'u1');
    }
    expect((await committee()).features).toHaveLength(4);
    await disableCommitteeFeature(committeeId, 'members', 'u1');
    expect((await committee()).features).not.toContain('members');
  });

  it('rolls back a new workspace when recording the feature fails', async () => {
    vi.spyOn(Committees, 'updateAsync').mockRejectedValueOnce(new Error('update failed'));
    await expect(enableCommitteeFeature(committeeId, 'meetings', 'u1')).rejects.toThrow('update failed');
    expect(await MeetingsWorkspaces.find({}).countAsync()).toBe(0);
    expect((await committee()).features).toEqual([]);
  });

  it('reports setup failures as FEATURE_ACTION_FAILED and changes nothing', async () => {
    vi.spyOn(DiscussionsWorkspaces, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(enableCommitteeFeature(committeeId, 'discussions', 'u1')).rejects.toMatchObject({
      message: expect.stringContaining('db down'),
      extensions: { code: 'FEATURE_ACTION_FAILED' },
    });
    expect((await committee()).features).toEqual([]);
    expect(await DiscussionsWorkspaces.find({}).countAsync()).toBe(0);
  });
});

describe('create committee with features', () => {
  let locationId: string;
  beforeEach(async () => {
    locationId = await OrgLocations.insertAsync({ name: 'Lahore', type: 'city' } as any);
  });

  it('creates the committee and enables the chosen features once each', async () => {
    const created = (await createCommittee(
      { name: 'Langar', locationId, features: ['meetings', 'members', 'meetings'] },
      'u1'
    )) as any;
    expect(created.name).toBe('Langar');
    expect(created.locationId).toBe(locationId);
    expect(created.createdBy).toBe('u1');
    expect(created.features).toEqual(['meetings', 'members']);
    const workspace = (await MeetingsWorkspaces.findOneAsync(created.meetingsWorkspaceId)) as any;
    expect(workspace.metadata).toEqual({ committeeId: created._id });
  });

  it('creates a committee without features', async () => {
    const created = (await createCommittee({ name: 'Langar', locationId }, 'u1')) as any;
    expect(created.features ?? []).toEqual([]);
  });

  it('adds sample data only when asked, and only for the enabled features', async () => {
    const plain = (await createCommittee(
      { name: 'Plain', locationId, features: ['meetings', 'polls'] },
      'u1'
    )) as any;
    expect(await Meetings.find({ workspaceId: plain.meetingsWorkspaceId }).countAsync()).toBe(0);
    expect(await Polls.find({ workspaceId: plain.pollsWorkspaceId }).countAsync()).toBe(0);

    const created = (await createCommittee(
      {
        name: 'Langar',
        locationId,
        features: ['members', 'meetings', 'polls', 'projects', 'documents', 'discussions'],
        includeSampleData: true,
      },
      'u1'
    )) as any;
    const meetings = await Meetings.find({ workspaceId: created.meetingsWorkspaceId }).fetchAsync();
    expect(meetings.map(m => m.status).sort()).toEqual(['completed', 'scheduled']);
    expect(meetings.find(m => m.status === 'completed')?.minutes?.text).toBeTruthy();
    expect(await MeetingActionItems.find({ workspaceId: created.meetingsWorkspaceId }).countAsync()).toBe(1);
    const polls = await Polls.find({ workspaceId: created.pollsWorkspaceId }).fetchAsync();
    expect(polls.map(p => p.status).sort()).toEqual(['draft', 'open']);
    expect(await Projects.find({ workspaceId: created.projectsWorkspaceId }).countAsync()).toBe(2);
    const tasks = await ProjectTasks.find({ workspaceId: created.projectsWorkspaceId }).fetchAsync();
    expect(tasks).toHaveLength(7);
    expect(tasks.filter(t => !t.projectId)).toHaveLength(2);
    expect(tasks.every(t => !t.assigneeId)).toBe(true);
    expect(await DmsFolders.find({ workspaceId: created.dmsWorkspaceId }).countAsync()).toBe(2);
    expect(await DmsDocuments.find({ workspaceId: created.dmsWorkspaceId }).countAsync()).toBe(3);
    const discussion = await DiscussionMessages.find({ workspaceId: created.discussionsWorkspaceId }).fetchAsync();
    expect(discussion.length).toBeGreaterThan(1);
    expect(discussion.some(m => m.threadId)).toBe(true);
    expect(created.members).toEqual([]);
  });

  it('creates nothing when the location is missing, a feature is unknown or fails to set up', async () => {
    await rejectsWith(createCommittee({ name: 'A', locationId: 'missing' }, 'u1'), 'NOT_FOUND');
    await rejectsWith(
      createCommittee({ name: 'B', locationId, features: ['meetings', 'teleport'] }, 'u1'),
      'BAD_USER_INPUT'
    );
    vi.spyOn(DiscussionsWorkspaces, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await rejectsWith(
      createCommittee({ name: 'C', locationId, features: ['polls', 'discussions'] }, 'u1'),
      'FEATURE_ACTION_FAILED'
    );
    expect(await Committees.find({ locationId }).countAsync()).toBe(0);
    expect(await MeetingsWorkspaces.find({}).countAsync()).toBe(0);
    expect(await PollsWorkspaces.find({}).countAsync()).toBe(0);
    expect(await DiscussionsWorkspaces.find({}).countAsync()).toBe(0);
  });
});

describe('discussions helpers and member hooks', () => {
  const messages = async () =>
    (await DiscussionMessages.find({}, { sort: { createdAt: 1 } }).fetchAsync()) as any[];

  beforeEach(async () => {
    await Users.insertAsync({ _id: 'u1', personId: 'p1', username: 'ali', profile: { name: 'Ali' } } as any);
    await Users.insertAsync({ _id: 'u2', personId: 'p2', profile: { name: 'Bilal' } } as any);
    await Users.insertAsync({ _id: 'u4', personId: 'p4', profile: { name: 'Danish' } } as any);
    await Committees.updateAsync(committeeId, {
      $set: {
        members: [
          { karkunId: 'p2', role: 'coordinator' },
          { karkunId: 'p1' },
          { karkunId: 'p3' },
          { karkunId: 'p4', role: 'observer' },
        ],
      },
    });
  });

  it('the workspace id lookups throw NOT_FOUND until Discussions is enabled', async () => {
    const c = await committee();
    expect(() => getCommitteeDiscussionsWorkspaceId(c)).toThrowError(/not enabled/);
    expect(() => getCommitteeMeetingsWorkspaceId(c)).toThrowError(/not enabled/);
    await enableCommitteeFeature(committeeId, 'discussions', 'u1');
    const enabled = await committee();
    expect(getCommitteeDiscussionsWorkspaceId(enabled)).toBe(enabled.discussionsWorkspaceId);
  });

  it('enabling leaves no notice per member', async () => {
    await enableCommitteeFeature(committeeId, 'discussions', 'u1');
    expect(await messages()).toEqual([]);
  });

  it('those taking part are the coordinators and members with a user', async () => {
    const members = await getCommitteeDiscussionMembers(await committee());
    expect(members.map(m => [m.userId, m.username])).toEqual([['u1', 'ali'], ['u2', null]]);
  });

  it('member hooks run only for enabled features and wrap failures', async () => {
    await runMemberHooks(await committee(), 'memberAdded', 'p1');
    expect(await messages()).toEqual([]);

    await enableCommitteeFeature(committeeId, 'discussions', 'u1');
    const enabled = await committee();
    await runMemberHooks(enabled, 'memberAdded', 'p3', 'member'); // no user: no notice
    expect(await messages()).toEqual([]);
    await runMemberHooks(enabled, 'memberAdded', 'p1', 'member');
    expect(await messages()).toHaveLength(1);

    vi.spyOn(DiscussionMessages, 'insertAsync').mockRejectedValueOnce(new Error('db down'));
    await expect(runMemberHooks(enabled, 'memberRemoved', 'p1')).rejects.toMatchObject({
      message: expect.stringContaining('remove the member from the committee discussion'),
      extensions: { code: 'FEATURE_ACTION_FAILED' },
    });
  });

  it('notes who joins and leaves the discussion, not observers', async () => {
    await enableCommitteeFeature(committeeId, 'discussions', 'u1');
    await setCommitteeMemberRole(committeeId, 'p4', 'member', 'u1');
    await setCommitteeMemberRole(committeeId, 'p4', 'observer', 'u1');
    await removeCommitteeMember(committeeId, 'p4', 'u1');
    expect((await messages()).map(m => [m.systemEvent, m.subjectUserId])).toEqual([
      ['member-added', 'u4'],
      ['member-removed', 'u4'],
    ]);
  });

  it('ignores unknown feature keys on the committee when running hooks', async () => {
    const c = { ...(await committee()), features: ['legacy-thing'] };
    await expect(runMemberHooks(c, 'memberAdded', 'p1')).resolves.toBeUndefined();
  });

  it('member access: who has a login account', async () => {
    const access = await getCommitteeMemberAccess(await committee());
    expect(access.get('p1')).toEqual({ hasLoginAccount: true });
    expect(access.get('p3')).toEqual({ hasLoginAccount: false });
    expect((await getCommitteeMemberAccess({ _id: 'c', name: 'x' })).size).toBe(0);
  });

  it('unread counts cover only discussions the user may read, and clear with their mentions', async () => {
    await enableCommitteeFeature(committeeId, 'discussions', 'u1');
    const c = await committee();
    const workspaceId = getCommitteeDiscussionsWorkspaceId(c);
    const participants = await getCommitteeDiscussionMembers(c);
    await sendDiscussionMessage(workspaceId, { _id: 'u2' }, 'Hi @ali', { participants });

    const u1 = { _id: 'u1', personId: 'p1' };
    const u4 = { _id: 'u4', personId: 'p4' };
    const one = [{ committeeId, unreadCount: 1 }];
    expect(await getMyDiscussionUnreadCounts(u1)).toEqual(one);
    expect(await getMyDiscussionUnreadCounts(u4)).toEqual(one);
    expect(await getMyDiscussionUnreadCounts({ _id: 'u2', personId: 'p2' })).toEqual([]);
    expect(await getMyDiscussionUnreadCounts({ _id: 'u9', personId: 'p9' })).toEqual([]);
    expect(await getMyDiscussionUnreadCounts(null)).toEqual([]);
    expect(await getMyNotificationCounts(u1)).toEqual([
      { committeeId, module: 'discussions', unreadCount: 1 },
    ]);

    const [message] = await messages();
    await markCommitteeDiscussionRead(c, 'u1', message.createdAt.toISOString());
    expect(await getMyDiscussionUnreadCounts(u1)).toEqual([]);
    expect(await getMyNotificationCounts(u1)).toEqual([]);
    await rejectsWith(markCommitteeDiscussionRead(c, 'u1', 'soon'), 'BAD_USER_INPUT');

    await sendDiscussionMessage(workspaceId, { _id: 'u2' }, 'More');
    await Committees.updateAsync(committeeId, { $set: { 'members.3.role': 'guest' } });
    expect(await getMyDiscussionUnreadCounts(u4)).toEqual([]); // guests cannot read it
    await disableCommitteeFeature(committeeId, 'discussions', 'u1');
    expect(await getMyDiscussionUnreadCounts(u1)).toEqual([]);
  });
});

describe('my notifications', () => {
  const dms = createNotifier('dms');
  const polls = createNotifier('polls');
  const user = { _id: 'u1', personId: 'p1' };
  let other: string;

  const publish = (notifier: ReturnType<typeof createNotifier>, id: string, workspaceId: string, extra = {}) =>
    notifier.publish({
      id,
      workspaceId,
      entityType: 'thing',
      entityId: 'e1',
      eventType: 'created',
      eventDetails: `Event ${id}`,
      createdAt: new Date(),
      ...extra,
    } as any);

  beforeEach(async () => {
    await Committees.updateAsync(committeeId, {
      $set: { dmsWorkspaceId: 'dmsW', pollsWorkspaceId: 'pollsW', features: ['documents'] },
    });
    other = await Committees.insertAsync({
      name: 'Other',
      members: [{ karkunId: 'p2' }],
      features: ['documents'],
      dmsWorkspaceId: 'otherDms',
    } as any);
  });

  it('shows only modules enabled on committees the person belongs to', async () => {
    await publish(dms, 'a', 'dmsW');
    await publish(polls, 'b', 'pollsW'); // polls feature is not enabled
    await publish(dms, 'c', 'otherDms'); // not my committee
    const mine = await getMyNotifications(user);
    expect(mine.map(n => n._id)).toEqual(['dms:a']);
    expect(mine[0]).toMatchObject({ committeeId, module: 'dms', isRead: false, recipientUserId: null, data: null });
    expect(other).toBeDefined();
  });

  it('only shows what is addressed to the user or to everyone', async () => {
    await publish(dms, 'mine', 'dmsW', { recipientUserId: 'u1' });
    await publish(dms, 'theirs', 'dmsW', { recipientUserId: 'u2' });
    await publish(dms, 'all', 'dmsW');
    expect((await getMyNotifications(user)).map(n => n._id).sort()).toEqual(['dms:all', 'dms:mine']);
  });

  it('returns nothing for a user without a person or id', async () => {
    await publish(dms, 'a', 'dmsW');
    expect(await getMyNotifications({ _id: 'u1' })).toEqual([]);
    expect(await getMyNotifications({ personId: 'p1' })).toEqual([]);
    expect(await getMyNotifications(null)).toEqual([]);
    expect(await getMyNotificationCounts(undefined)).toEqual([]);
    await expect(markMyNotificationsRead(null, ['dms:a'])).resolves.toBe(true);
  });

  it('filters by committee and module, and pages', async () => {
    await publish(dms, 'a', 'dmsW');
    await publish(dms, 'b', 'dmsW');
    expect(await getMyNotifications(user, { module: 'polls' })).toEqual([]);
    expect(await getMyNotifications(user, { committeeId: other })).toEqual([]);
    expect(await getMyNotifications(user, { committeeId, module: 'dms' })).toHaveLength(2);
    expect(await getMyNotifications(user, { limit: 1 })).toHaveLength(1);
    expect(await getMyNotifications(user, { limit: 1, offset: 1 })).toHaveLength(1);
  });

  it('counts unread per committee and module and marks read only what the user can see', async () => {
    await publish(dms, 'a', 'dmsW');
    await publish(dms, 'b', 'dmsW');
    await publish(dms, 'hidden', 'otherDms');
    expect(await getMyNotificationCounts(user)).toEqual([{ committeeId, module: 'dms', unreadCount: 2 }]);

    await markMyNotificationsRead(user, ['dms:a', 'dms:hidden']);
    expect(await getMyNotificationCounts(user)).toEqual([{ committeeId, module: 'dms', unreadCount: 1 }]);
    const read = (await getMyNotifications(user)).find(n => n._id === 'dms:a')!;
    expect(read.isRead).toBe(true);
    // The other committee's notification stays unread for its own members.
    expect(await Notifications.find({ _id: 'dms:hidden' }).countAsync()).toBe(1);
    const otherCounts = await getMyNotificationCounts({ _id: 'u2', personId: 'p2' });
    expect(otherCounts).toEqual([{ committeeId: other, module: 'dms', unreadCount: 1 }]);
  });
});
