import { Migrations } from 'meteor/quave:migrations';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import { ensureVisitorTokenIndexes } from 'meteor/idreesia-common/server/business-logic/security/visitor-tokens';

// Add Parking/Baggage Token became Issue Parking/Baggage Token, which now
// covers taking the token back as well. Whoever held the old permission -
// users, user groups and committees - gets the new one.
const RENAMES: [string, string][] = [
  ['security-add-parking-token', Permissions.SECURITY_ISSUE_PARKING_TOKEN],
  ['security-add-baggage-token', Permissions.SECURITY_ISSUE_BAGGAGE_TOKEN],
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

    await ensureVisitorTokenIndexes();
  },
});
