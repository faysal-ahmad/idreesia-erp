import {
  DISCUSSIONS_MODULE,
  DiscussionSystemEvent,
} from 'meteor/idreesia-common/constants/discussions';
import { runInTransaction } from 'meteor/idreesia-common/server/collections';
import {
  DiscussionsWorkspaces,
  type DiscussionsWorkspaceDocument,
} from 'meteor/idreesia-common/server/collections/discussions';
import type {
  HeadlessModule,
  WorkspaceRef,
} from 'meteor/idreesia-common/server/headless';

import { requireWorkspace } from './internal';
import { addNotice } from './messages';

const toRef = (workspaceId: string): WorkspaceRef => ({
  module: DISCUSSIONS_MODULE,
  workspaceId,
});

/** Finds a workspace, deleted ones included. */
export const findDiscussionsWorkspace = async (
  workspaceId: string
): Promise<DiscussionsWorkspaceDocument | null> =>
  (await DiscussionsWorkspaces.findOneAsync(workspaceId)) ?? null;

/** Brings a soft-deleted workspace back, with its history. */
export const restoreDiscussionsWorkspace = (
  workspaceId: string,
  userId: string
): Promise<WorkspaceRef> =>
  runInTransaction(async () => {
    const workspace = await requireWorkspace(workspaceId, { includeDeleted: true });
    if (workspace.deletedAt) {
      await DiscussionsWorkspaces.updateAsync(workspaceId, {
        $set: { updatedAt: new Date(), updatedBy: userId },
        $unset: { deletedAt: 1, deletedBy: 1 },
      });
      await addNotice(workspaceId, DiscussionSystemEvent.TURNED_ON);
    }
    return toRef(workspaceId);
  });

/**
 * The discussions module as a headless module. It keeps no membership of its
 * own (callers decide who may use a workspace); adding and removing users
 * only leaves a notice in the discussion.
 */
export const discussionsModule: HeadlessModule = {
  name: DISCUSSIONS_MODULE,

  async createWorkspace({ name, createdBy, metadata }) {
    const date = new Date();
    const workspaceId = await DiscussionsWorkspaces.insertAsync({
      name,
      ...(metadata ? { metadata } : {}),
      createdAt: date,
      createdBy,
      updatedAt: date,
      updatedBy: createdBy,
    });
    return toRef(workspaceId);
  },

  // Soft-deletes the workspace, keeping its messages;
  // restoreDiscussionsWorkspace brings it back.
  archiveWorkspace: ({ workspaceId }, userId) =>
    runInTransaction(async () => {
      const workspace = await requireWorkspace(workspaceId, { includeDeleted: true });
      if (workspace.deletedAt) return;
      await addNotice(workspaceId, DiscussionSystemEvent.TURNED_OFF);
      await DiscussionsWorkspaces.updateAsync(workspaceId, {
        $set: { deletedAt: new Date(), deletedBy: userId },
      });
    }),

  async addUser({ workspaceId }, userId) {
    await requireWorkspace(workspaceId);
    await addNotice(workspaceId, DiscussionSystemEvent.MEMBER_ADDED, userId);
  },

  async removeUser({ workspaceId }, userId) {
    await requireWorkspace(workspaceId);
    await addNotice(workspaceId, DiscussionSystemEvent.MEMBER_REMOVED, userId);
  },
};
