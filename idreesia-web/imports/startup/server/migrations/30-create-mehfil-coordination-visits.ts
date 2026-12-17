import { Migrations } from 'meteor/quave:migrations';

import { ensureVisitIndexes } from 'meteor/idreesia-common/server/business-logic/mehfil-coordination/visits';

Migrations.add({
  version: 30,
  name: 'Create the Mehfil Coordination visit indexes',
  async up() {
    await ensureVisitIndexes();
  },
});
