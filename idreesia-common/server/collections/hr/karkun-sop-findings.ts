import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunSopFinding as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunSopFindingDocument } from './karkun-sop-rule-types';

class KarkunSopFindings extends AggregatableCollection<KarkunSopFindingDocument> {
  constructor(name = 'hr-karkun-sop-findings', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunSopFindings();
