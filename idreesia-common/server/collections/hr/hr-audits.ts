import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrAudit as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrAuditDocument } from './qms-types';

class HrAudits extends AggregatableCollection<HrAuditDocument> {
  constructor(name = 'hr-audits', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrAudits();
