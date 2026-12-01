import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { BonusRun as BonusRunSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { BonusRunDocument } from './payment-types';

class BonusRuns extends AggregatableCollection<BonusRunDocument> {
  constructor(name = 'hr-bonus-runs', options = {}) {
    super(name, options);
    this.attachSchema(BonusRunSchema);
  }
}

export default new BonusRuns();
