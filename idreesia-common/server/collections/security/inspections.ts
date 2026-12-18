import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityInspection as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityInspectionDocument } from './incident-types';

class SecurityInspections extends AggregatableCollection<SecurityInspectionDocument> {
  constructor(name = 'security-inspections', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityInspections();
