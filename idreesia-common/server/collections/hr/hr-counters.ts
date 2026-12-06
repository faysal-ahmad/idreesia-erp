import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrCounter as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrCounterDocument } from './qms-types';

class HrCounters extends AggregatableCollection<HrCounterDocument> {
  constructor(name = 'hr-counters', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrCounters();
