import { Migrations } from 'meteor/quave:migrations';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';

// The Visitor, Baggage and Parking reports used to open with any of these.
const PREVIOUS = [
  Permissions.SECURITY_VIEW_VISITORS,
  Permissions.SECURITY_CREATE_VISITORS,
  Permissions.SECURITY_EDIT_VISITORS,
];
const REPORTS = [
  Permissions.SECURITY_VIEW_VISITOR_REPORT,
  Permissions.SECURITY_VIEW_BAGGAGE_REPORT,
  Permissions.SECURITY_VIEW_PARKING_REPORT,
];

Migrations.add({
  version: 28,
  name: 'Give each Security report its own permission',
  // Whoever could open the reports - users, user groups and committees - still
  // can; each report can then be taken away on the Permissions page.
  async up() {
    for (const collection of [Users, UserGroups, Committees]) {
      await collection
        .rawCollection()
        .updateMany(
          { permissions: { $in: PREVIOUS } },
          { $addToSet: { permissions: { $each: REPORTS } } }
        );
    }
  },
});
