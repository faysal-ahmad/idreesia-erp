import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { AuditChecklist as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AuditChecklistDocument } from './qms-types';

class AuditChecklists extends AggregatableCollection<AuditChecklistDocument> {
  constructor(name = 'hr-audit-checklists', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new AuditChecklists();
