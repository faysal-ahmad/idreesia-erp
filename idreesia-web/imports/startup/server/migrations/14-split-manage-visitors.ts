import { Migrations } from 'meteor/quave:migrations';

import { Permissions } from 'meteor/idreesia-common/constants';
import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';

// The old Manage Visitors permission, split into Create Visitors and Edit
// Visitors. Whoever held it - users, Security user groups and committees -
// gets both.
const MANAGE_VISITORS = 'security-manage-visitors';
const REPLACEMENTS = [
  Permissions.SECURITY_CREATE_VISITORS,
  Permissions.SECURITY_EDIT_VISITORS,
];

Migrations.add({
  version: 14,
  name: 'Split Manage Visitors into Create and Edit Visitors',
  async up() {
    for (const collection of [Users, UserGroups, Committees]) {
      const raw = collection.rawCollection();
      await raw.updateMany(
        { permissions: MANAGE_VISITORS },
        { $addToSet: { permissions: { $each: REPLACEMENTS } } }
      );
      await raw.updateMany(
        { permissions: MANAGE_VISITORS },
        { $pull: { permissions: MANAGE_VISITORS } }
      );
    }
  },
});
