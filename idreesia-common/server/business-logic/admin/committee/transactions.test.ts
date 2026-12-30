import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  DiscussionMessages,
  DiscussionsWorkspaces,
} from 'meteor/idreesia-common/server/collections/discussions';
import Committees from 'meteor/idreesia-common/server/collections/admin/committees';

import { discussionsHandler } from './discussions';
import type { CommitteeDoc } from './types';

// Enabling or disabling a feature runs the feature's handler and records the
// result on the committee in one transaction (as enableCommitteeFeature and
// disableCommitteeFeature do), so both happen or neither does.

const committeeDoc = async () =>
  (await Committees.findOneAsync(committeeId)) as unknown as CommitteeDoc;

const enable = () =>
  runInTransaction(async () => {
    const data = await discussionsHandler.enable(await committeeDoc(), 'u1');
    await Committees.updateAsync(committeeId, {
      $addToSet: { features: 'discussions' },
      $set: { ...data },
    });
  });

const disable = () =>
  runInTransaction(async () => {
    await discussionsHandler.disable(await committeeDoc(), 'u1');
    await Committees.updateAsync(committeeId, {
      $pull: { features: 'discussions' },
    });
  });

let committeeId: string;

beforeEach(async () => {
  vi.clearAllMocks();
  committeeId = await Committees.insertAsync({
    name: 'Committee',
    members: [],
    features: [],
  } as any);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('committee feature transactions', () => {
  it('keeps no workspace when enabling fails', async () => {
    vi.spyOn(Committees, 'updateAsync').mockRejectedValueOnce(
      new Error('committee update failed')
    );

    await expect(enable()).rejects.toThrow('committee update failed');

    expect(await DiscussionsWorkspaces.find({}).countAsync()).toBe(0);
    expect((await Committees.findOneAsync(committeeId))?.features).toEqual([]);
  });

  it('records the workspace when enabling succeeds', async () => {
    await enable();

    const committee = (await Committees.findOneAsync(committeeId)) as any;
    expect(committee.features).toEqual(['discussions']);
    expect(
      await DiscussionsWorkspaces.findOneAsync(committee.discussionsWorkspaceId)
    ).toMatchObject({ metadata: { committeeId } });
  });

  it('leaves the discussion as it was when disabling fails', async () => {
    await enable();
    vi.spyOn(Committees, 'updateAsync').mockRejectedValueOnce(
      new Error('committee update failed')
    );

    await expect(disable()).rejects.toThrow('committee update failed');

    const committee = (await Committees.findOneAsync(committeeId)) as any;
    expect(committee.features).toEqual(['discussions']);
    expect(
      (await DiscussionsWorkspaces.findOneAsync(committee.discussionsWorkspaceId))
        ?.deletedAt
    ).toBeUndefined();
    // The "turned off" notice went with it.
    expect(await DiscussionMessages.find({}).countAsync()).toBe(0);
  });
});
