import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceCounter as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceCounterDocument } from './types';

class CorrespondenceCounters extends AggregatableCollection<CorrespondenceCounterDocument> {
  constructor(name = 'correspondence-counters', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceCounters();
