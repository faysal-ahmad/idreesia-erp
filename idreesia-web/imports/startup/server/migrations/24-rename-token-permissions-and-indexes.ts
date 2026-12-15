import { Migrations } from 'meteor/quave:migrations';

import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';

// Add Parking/Baggage Token became Issue Parking/Baggage Token, which now
// covers taking the token back as well. Whoever held the old permission -
// users, user groups and committees - gets the new one. Migration 25 renames
// them again, to the card permissions, so the names here are literals.
const RENAMES: [string, string][] = [
  ['security-add-parking-token', 'security-issue-parking-token'],
  ['security-add-baggage-token', 'security-issue-baggage-token'],
];

Migrations.add({
  version: 24,
  name: 'Rename the visitor token permissions; create visitor token indexes',
  async up() {
    for (const collection of [Users, UserGroups, Committees]) {
      const raw = collection.rawCollection();
      for (const [from, to] of RENAMES) {
        await raw.updateMany({ permissions: from }, { $addToSet: { permissions: to } });
        await raw.updateMany({ permissions: from }, { $pull: { permissions: from } });
      }
    }

    // The visitor token indexes this used to create went with the tokens
    // themselves; migration 25 drops their collection.
  },
});
