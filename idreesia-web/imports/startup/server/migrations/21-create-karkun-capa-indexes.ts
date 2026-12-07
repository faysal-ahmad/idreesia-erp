import { Migrations } from 'meteor/quave:migrations';

import { ensureKarkunCapaIndexes } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-qms-indexes';

Migrations.add({
  version: 21,
  name: 'Create HR - Karkuns quality (NCRs, duty readiness audits) indexes',
  async up() {
    await ensureKarkunCapaIndexes();
  },
});
