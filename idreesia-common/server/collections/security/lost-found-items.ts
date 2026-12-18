import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityLostFoundItem as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityLostFoundItemDocument } from './incident-types';

class SecurityLostFoundItems extends AggregatableCollection<SecurityLostFoundItemDocument> {
  constructor(name = 'security-lost-found-items', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityLostFoundItems();
