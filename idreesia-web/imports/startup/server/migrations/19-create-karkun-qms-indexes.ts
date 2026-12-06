import { Migrations } from 'meteor/quave:migrations';

import { ensureKarkunQmsIndexes } from 'meteor/idreesia-common/server/business-logic/hr-karkuns/karkun-qms-indexes';

Migrations.add({
  version: 19,
  name: 'Create HR - Karkuns quality (competence, training, files) indexes',
  async up() {
    await ensureKarkunQmsIndexes();
  },
});
