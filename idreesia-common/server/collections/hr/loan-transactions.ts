import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { LoanTransaction as LoanTransactionSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { LoanTransactionDocument } from './payment-types';

class LoanTransactions extends AggregatableCollection<LoanTransactionDocument> {
  constructor(name = 'hr-loan-transactions', options = {}) {
    super(name, options);
    this.attachSchema(LoanTransactionSchema);
  }
}

export default new LoanTransactions();
