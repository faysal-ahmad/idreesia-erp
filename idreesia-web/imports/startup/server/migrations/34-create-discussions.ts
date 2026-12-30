import { Migrations } from 'meteor/quave:migrations';

import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import {
  DiscussionMessages,
  DiscussionsWorkspaces,
} from 'meteor/idreesia-common/server/collections/discussions';

// The page that listed the Rocket.Chat groups is gone.
const OLD_PERMISSION = 'admin-view-chat-groups';

Migrations.add({
  version: 34,
  name: 'Create the Discussions indexes; remove what linked to Rocket.Chat',
  async up() {
    const messages = DiscussionMessages.rawCollection();
    // The main list, older pages, search and unread counts.
    await messages.createIndex({ workspaceId: 1, createdAt: -1, _id: -1 });
    // What changed since the last sync.
    await messages.createIndex({ workspaceId: 1, updatedAt: 1 });
    await messages.createIndex(
      { workspaceId: 1, threadId: 1, createdAt: 1 },
      { partialFilterExpression: { threadId: { $exists: true } } }
    );
    await messages.createIndex(
      { workspaceId: 1, pinnedAt: 1 },
      { partialFilterExpression: { pinnedAt: { $exists: true } } }
    );
    await messages.createIndex(
      { workspaceId: 1, starredBy: 1 },
      { partialFilterExpression: { starredBy: { $exists: true } } }
    );
    await messages.createIndex(
      { 'attachments._id': 1 },
      { partialFilterExpression: { 'attachments._id': { $exists: true } } }
    );

    const users = Users.rawCollection();
    await users.updateMany(
      { $or: [{ chatUserId: { $exists: true } }, { chatAuthToken: { $exists: true } }] },
      { $unset: { chatUserId: 1, chatAuthToken: 1 } }
    );
    const indexes = await users.indexes();
    for (const index of indexes) {
      if ('chatUserId' in index.key) await users.dropIndex(index.name!);
    }
    await DiscussionsWorkspaces.rawCollection().updateMany(
      { chatGroupId: { $exists: true } },
      { $unset: { chatGroupId: 1 } } as never
    );

    for (const collection of [Users, UserGroups, Committees]) {
      await collection
        .rawCollection()
        .updateMany(
          { permissions: OLD_PERMISSION },
          { $pull: { permissions: OLD_PERMISSION } } as never
        );
    }
  },
});
