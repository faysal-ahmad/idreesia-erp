import { Migrations } from 'meteor/quave:migrations';

import { ensureQmsIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees/qms-indexes';

Migrations.add({
  version: 15,
  name: 'Create HR quality (competence, training, files) indexes',
  async up() {
    await ensureQmsIndexes();
  },
});
