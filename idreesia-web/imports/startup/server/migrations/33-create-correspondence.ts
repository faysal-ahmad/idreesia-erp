import { Migrations } from 'meteor/quave:migrations';

import { ensureCorrespondenceIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence';
import {
  Committees,
  UserGroups,
  Users,
} from 'meteor/idreesia-common/server/collections/admin';
import {
  CorrespondenceIssueCategories,
  CorrespondenceLibraryResponses,
  CorrespondenceQuestionnaires,
} from 'meteor/idreesia-common/server/collections/correspondence';

const CASE_INSENSITIVE = { locale: 'en', strength: 2 } as const;

// The permissions of the Rocket.Chat inbox, which this module replaces. The
// new permissions cover more, so nobody is given them automatically.
const OLD_PERMISSIONS = [
  'correspondence-inbox-view-messages',
  'correspondence-inbox-reply-to-messages',
];

Migrations.add({
  version: 33,
  name: 'Create the Correspondence indexes; remove the old inbox permissions',
  async up() {
    await CorrespondenceIssueCategories.rawCollection().createIndex(
      { name: 1 },
      { unique: true, collation: CASE_INSENSITIVE }
    );
    await CorrespondenceQuestionnaires.rawCollection().createIndex(
      { name: 1 },
      { unique: true, collation: CASE_INSENSITIVE }
    );
    await CorrespondenceLibraryResponses.rawCollection().createIndex(
      { name: 1 },
      { unique: true, collation: CASE_INSENSITIVE }
    );
    await ensureCorrespondenceIndexes();

    for (const collection of [Users, UserGroups, Committees]) {
      await collection
        .rawCollection()
        .updateMany(
          { permissions: { $in: OLD_PERMISSIONS } },
          { $pull: { permissions: { $in: OLD_PERMISSIONS } } } as never
        );
    }
  },
});
