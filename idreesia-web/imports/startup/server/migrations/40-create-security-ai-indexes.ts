import { Migrations } from 'meteor/quave:migrations';

import { ensureSecurityAiIndexes } from 'meteor/idreesia-common/server/business-logic/security-ai/ai-indexes';

Migrations.add({
  version: 40,
  name: 'Create Security AI indexes (chat and query result retention)',
  async up() {
    await ensureSecurityAiIndexes();
  },
});
