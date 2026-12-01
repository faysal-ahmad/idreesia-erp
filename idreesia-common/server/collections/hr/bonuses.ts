import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Bonus as BonusSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { BonusDocument } from './payment-types';

class Bonuses extends AggregatableCollection<BonusDocument> {
  constructor(name = 'hr-bonuses', options = {}) {
    super(name, options);
    this.attachSchema(BonusSchema);
  }
}

export default new Bonuses();
