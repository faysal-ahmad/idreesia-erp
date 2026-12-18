import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityDrill as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityDrillDocument } from './incident-types';

class SecurityDrills extends AggregatableCollection<SecurityDrillDocument> {
  constructor(name = 'security-drills', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityDrills();
