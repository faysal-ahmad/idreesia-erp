import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityIncident as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityIncidentDocument } from './incident-types';

class SecurityIncidents extends AggregatableCollection<SecurityIncidentDocument> {
  constructor(name = 'security-incidents', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityIncidents();
