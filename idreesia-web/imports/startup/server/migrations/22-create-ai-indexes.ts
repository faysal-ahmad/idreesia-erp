import { Migrations } from 'meteor/quave:migrations';

import { ensureAiIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees-ai/ai-indexes';
import { ensureSopRuleIndexes } from 'meteor/idreesia-common/server/business-logic/hr-employees-ai/sop-rules';

Migrations.add({
  version: 22,
  name: 'Create HR AI indexes (conversation, usage log and query result retention; SOP rules and findings)',
  async up() {
    await ensureAiIndexes();
    await ensureSopRuleIndexes();
  },
});
