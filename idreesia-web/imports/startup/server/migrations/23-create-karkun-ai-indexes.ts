import { Migrations } from 'meteor/quave:migrations';

import { ensureKarkunAiIndexes } from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai/ai-indexes';
import { ensureSopRuleIndexes } from 'meteor/idreesia-common/server/business-logic/hr-karkuns-ai/sop-rules';

Migrations.add({
  version: 23,
  name: 'Create HR Karkuns AI indexes (conversation and query result retention; SOP rules and findings)',
  async up() {
    await ensureKarkunAiIndexes();
    await ensureSopRuleIndexes();
  },
});
