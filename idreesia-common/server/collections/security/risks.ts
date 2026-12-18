import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityRisk as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityRiskDocument } from './incident-types';

class SecurityRisks extends AggregatableCollection<SecurityRiskDocument> {
  constructor(name = 'security-risks', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityRisks();
