import { Migrations } from 'meteor/quave:migrations';

import { createCorrespondenceIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence';

Migrations.add({
  version: 36,
  name: 'Create the index for files of Correspondence conversations',
  async up() {
    await createCorrespondenceIndexes();
  },
});
