import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunAudit as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunAuditDocument } from './karkun-qms-types';

class KarkunAudits extends AggregatableCollection<KarkunAuditDocument> {
  constructor(name = 'hr-karkun-audits', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunAudits();
