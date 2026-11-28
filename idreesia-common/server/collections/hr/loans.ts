import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Loan as LoanSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { LoanDocument } from './payment-types';

class Loans extends AggregatableCollection<LoanDocument> {
  constructor(name = 'hr-loans', options = {}) {
    super(name, options);
    this.attachSchema(LoanSchema);
  }
}

export default new Loans();
