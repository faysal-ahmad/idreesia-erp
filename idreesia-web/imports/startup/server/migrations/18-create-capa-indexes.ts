import { Migrations } from 'meteor/quave:migrations';

import { ensureCapaIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees/qms-indexes';

Migrations.add({
  version: 18,
  name: 'Create HR corrective action, disciplinary and audit indexes',
  async up() {
    await ensureCapaIndexes();
  },
});
