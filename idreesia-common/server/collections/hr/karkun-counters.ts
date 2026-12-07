import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunCounter as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunCounterDocument } from './karkun-qms-types';

class KarkunCounters extends AggregatableCollection<KarkunCounterDocument> {
  constructor(name = 'hr-karkun-counters', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunCounters();
