import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunAuditChecklist as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunAuditChecklistDocument } from './karkun-qms-types';

class KarkunAuditChecklists extends AggregatableCollection<KarkunAuditChecklistDocument> {
  constructor(name = 'hr-karkun-audit-checklists', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunAuditChecklists();
