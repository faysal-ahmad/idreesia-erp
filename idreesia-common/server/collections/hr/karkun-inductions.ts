import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunInduction as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunInductionDocument } from './karkun-qms-types';

class KarkunInductions extends AggregatableCollection<KarkunInductionDocument> {
  constructor(name = 'hr-karkun-inductions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunInductions();
