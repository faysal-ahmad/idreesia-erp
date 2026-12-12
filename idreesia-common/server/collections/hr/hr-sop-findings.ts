import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SopFinding as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { SopFindingDocument } from './sop-rule-types';

class SopFindings extends AggregatableCollection<SopFindingDocument> {
  constructor(name = 'hr-sop-findings', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SopFindings();
