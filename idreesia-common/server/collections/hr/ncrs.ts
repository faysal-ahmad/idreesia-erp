import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Ncr as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { NcrDocument } from './qms-types';

class Ncrs extends AggregatableCollection<NcrDocument> {
  constructor(name = 'hr-ncrs', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new Ncrs();
