import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityRestriction as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityRestrictionDocument } from './incident-types';

class SecurityRestrictions extends AggregatableCollection<SecurityRestrictionDocument> {
  constructor(name = 'security-restrictions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityRestrictions();
