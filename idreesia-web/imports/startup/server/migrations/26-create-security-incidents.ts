import { Migrations } from 'meteor/quave:migrations';

import { seedSecurityIncidentCategories } from 'meteor/idreesia-common/server/business-logic/security/incident-setup';
import { ensureSecurityIncidentIndexes } from 'meteor/idreesia-common/server/business-logic/security/incidents';

Migrations.add({
  version: 26,
  name: 'Create Security incident indexes and the default incident categories',
  async up() {
    await ensureSecurityIncidentIndexes();
    await seedSecurityIncidentCategories({ _id: 'migration' });
  },
});
