import { Migrations } from 'meteor/quave:migrations';

import { ensureCorrespondenceAiIndexes } from 'meteor/idreesia-common/server/business-logic/correspondence-ai/ai-indexes';

Migrations.add({
  version: 39,
  name: 'Create Correspondence AI indexes (chat and query result retention)',
  async up() {
    await ensureCorrespondenceAiIndexes();
  },
});
