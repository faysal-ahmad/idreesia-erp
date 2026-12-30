import { Migrations } from 'meteor/quave:migrations';

import { createCorrespondenceIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence';
import { CorrespondenceConversations } from 'meteor/idreesia-common/server/collections/correspondence';

Migrations.add({
  version: 35,
  name: 'Allow several Correspondence conversations without an issue category per person',
  async up() {
    // The unique index on person and issue category now leaves out conversations
    // without a category. An index can't be changed, so the old one is replaced.
    const conversations = CorrespondenceConversations.rawCollection();
    for (const index of await conversations.indexes()) {
      if ('issueCategoryId' in index.key && index.unique && !index.partialFilterExpression) {
        await conversations.dropIndex(index.name!);
      }
    }
    await createCorrespondenceIndexes();
  },
});
