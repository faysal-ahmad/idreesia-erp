import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SopRule as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { SopRuleDocument } from './sop-rule-types';

class SopRules extends AggregatableCollection<SopRuleDocument> {
  constructor(name = 'hr-sop-rules', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SopRules();
