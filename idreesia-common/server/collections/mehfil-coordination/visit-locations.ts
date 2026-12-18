import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { MehfilCoordinationVisitLocation as Schema } from 'meteor/idreesia-common/server/schemas/mehfil-coordination';

import type { VisitLocationDocument } from './types';

class MehfilCoordinationVisitLocations extends AggregatableCollection<VisitLocationDocument> {
  constructor(name = 'mehfil-coordination-visit-locations', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new MehfilCoordinationVisitLocations();
