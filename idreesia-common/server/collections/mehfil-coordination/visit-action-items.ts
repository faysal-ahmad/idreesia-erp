import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { MehfilCoordinationVisitActionItem as Schema } from 'meteor/idreesia-common/server/schemas/mehfil-coordination';

import type { VisitActionItemDocument } from './types';

class MehfilCoordinationVisitActionItems extends AggregatableCollection<VisitActionItemDocument> {
  constructor(name = 'mehfil-coordination-visit-action-items', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new MehfilCoordinationVisitActionItems();
