import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { BonusType as BonusTypeSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { BonusTypeDocument } from './payment-types';

class BonusTypes extends AggregatableCollection<BonusTypeDocument> {
  constructor(name = 'hr-bonus-types', options = {}) {
    super(name, options);
    this.attachSchema(BonusTypeSchema);
  }
}

export default new BonusTypes();
