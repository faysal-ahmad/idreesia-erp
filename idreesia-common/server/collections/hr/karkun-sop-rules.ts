import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunSopRule as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunSopRuleDocument } from './karkun-sop-rule-types';

class KarkunSopRules extends AggregatableCollection<KarkunSopRuleDocument> {
  constructor(name = 'hr-karkun-sop-rules', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunSopRules();
