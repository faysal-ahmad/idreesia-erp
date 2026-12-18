import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { PurchasingProject as Schema } from 'meteor/idreesia-common/server/schemas/purchasing';

import type { PurchasingProjectDocument } from './types';

class PurchasingProjects extends AggregatableCollection<PurchasingProjectDocument> {
  constructor(name = 'purchasing-projects', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new PurchasingProjects();
