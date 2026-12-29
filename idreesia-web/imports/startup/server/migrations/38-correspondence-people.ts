import { Migrations } from 'meteor/quave:migrations';

import { createCorrespondenceIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

// What was recorded before conversations could have several issue categories and be
// reported on someone's behalf. It was only test data, so it isn't converted. The setup
// data (issue categories, questionnaires and the response library) stays.
const OLD_COLLECTIONS = [
  'correspondence-customers',
  'correspondence-conversations',
  'correspondence-entries',
  'correspondence-files',
  'correspondence-counters',
];

Migrations.add({
  version: 38,
  name: 'Start Correspondence afresh, with people instead of customers',
  async up() {
    const db = CorrespondenceConversations.rawDatabase();
    for (const name of OLD_COLLECTIONS) {
      // Their indexes go with them.
      if (await db.listCollections({ name }).hasNext()) await db.dropCollection(name);
    }
    await createCorrespondenceIndexes();
  },
});
