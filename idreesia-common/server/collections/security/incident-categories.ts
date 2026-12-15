import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityIncidentCategory as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityIncidentCategoryDocument } from './incident-types';

class SecurityIncidentCategories extends AggregatableCollection<SecurityIncidentCategoryDocument> {
  constructor(name = 'security-incident-categories', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityIncidentCategories();
