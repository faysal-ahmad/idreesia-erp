import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityInspectionChecklist as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityInspectionChecklistDocument } from './incident-types';

class SecurityInspectionChecklists extends AggregatableCollection<SecurityInspectionChecklistDocument> {
  constructor(name = 'security-inspection-checklists', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityInspectionChecklists();
