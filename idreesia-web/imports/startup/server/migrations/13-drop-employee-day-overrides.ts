import { Migrations } from 'meteor/quave:migrations';

import { Jobs } from 'meteor/idreesia-common/server/collections/hr';

// MongoDB's error code for a collection that doesn't exist.
const NAMESPACE_NOT_FOUND = 26;

// The job roster can no longer be changed by hand (approved leave takes an
// employee off it), so the per-day roster changes are gone. The collection
// never held data in production.
Migrations.add({
  version: 13,
  name: 'Drop hr-employee-day-overrides',
  async up() {
    try {
      await Jobs.rawDatabase().dropCollection('hr-employee-day-overrides');
    } catch (error) {
      if ((error as { code?: number }).code !== NAMESPACE_NOT_FOUND) throw error;
    }
  },
});
