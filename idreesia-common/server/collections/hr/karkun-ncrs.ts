import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunNcr as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunNcrDocument } from './karkun-qms-types';

class KarkunNcrs extends AggregatableCollection<KarkunNcrDocument> {
  constructor(name = 'hr-karkun-ncrs', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunNcrs();
