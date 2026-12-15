import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityArea as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityAreaDocument } from './incident-types';

class SecurityAreas extends AggregatableCollection<SecurityAreaDocument> {
  constructor(name = 'security-areas', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityAreas();
