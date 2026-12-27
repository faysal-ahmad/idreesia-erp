import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceCustomer as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceCustomerDocument } from './types';

class CorrespondenceCustomers extends AggregatableCollection<CorrespondenceCustomerDocument> {
  constructor(name = 'correspondence-customers', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceCustomers();
