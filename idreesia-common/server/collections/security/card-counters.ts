import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityCardCounter as SecurityCardCounterSchema } from 'meteor/idreesia-common/server/schemas/security';

export interface SecurityCardCounterDocument {
  _id: string;
  seq: number;
}

class SecurityCardCounters extends AggregatableCollection<SecurityCardCounterDocument> {
  constructor(name = 'security-card-counters', options = {}) {
    super(name, options);
    this.attachSchema(SecurityCardCounterSchema);
  }
}

export default new SecurityCardCounters();
