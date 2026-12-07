import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Induction as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { InductionDocument } from './qms-types';

class Inductions extends AggregatableCollection<InductionDocument> {
  constructor(name = 'hr-inductions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new Inductions();
