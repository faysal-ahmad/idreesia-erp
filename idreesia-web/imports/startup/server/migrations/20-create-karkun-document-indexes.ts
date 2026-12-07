import { Migrations } from 'meteor/quave:migrations';

import { ensureKarkunDocumentIndexes } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-qms-indexes';

Migrations.add({
  version: 20,
  name: 'Create HR - Karkuns quality (documents, inductions) indexes',
  async up() {
    await ensureKarkunDocumentIndexes();
  },
});
