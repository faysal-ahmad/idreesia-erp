import { Migrations } from 'meteor/quave:migrations';

import { ensureDocumentIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees/qms-indexes';

Migrations.add({
  version: 16,
  name: 'Create HR controlled document and induction indexes',
  async up() {
    await ensureDocumentIndexes();
  },
});
