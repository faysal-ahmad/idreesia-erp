import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityCounter as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityCounterDocument } from './incident-types';

class SecurityCounters extends AggregatableCollection<SecurityCounterDocument> {
  constructor(name = 'security-counters', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityCounters();
