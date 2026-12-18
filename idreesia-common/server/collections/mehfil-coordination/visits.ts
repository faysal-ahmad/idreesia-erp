import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { MehfilCoordinationVisit as Schema } from 'meteor/idreesia-common/server/schemas/mehfil-coordination';

import type { VisitDocument } from './types';

class MehfilCoordinationVisits extends AggregatableCollection<VisitDocument> {
  constructor(name = 'mehfil-coordination-visits', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new MehfilCoordinationVisits();
