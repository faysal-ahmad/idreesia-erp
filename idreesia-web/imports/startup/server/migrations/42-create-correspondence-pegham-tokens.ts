import { Migrations } from 'meteor/quave:migrations';

import { createCorrespondenceIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence';

Migrations.add({
  version: 42,
  name: 'Create the indexes of Correspondence Pegham tokens',
  async up() {
    await createCorrespondenceIndexes();
  },
});
