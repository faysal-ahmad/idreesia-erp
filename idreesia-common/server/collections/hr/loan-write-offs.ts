import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { LoanWriteOff as LoanWriteOffSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { LoanWriteOffDocument } from './payment-types';

class LoanWriteOffs extends AggregatableCollection<LoanWriteOffDocument> {
  constructor(name = 'hr-loan-write-offs', options = {}) {
    super(name, options);
    this.attachSchema(LoanWriteOffSchema);
  }
}

export default new LoanWriteOffs();
