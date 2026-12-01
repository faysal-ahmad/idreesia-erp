import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { BenefitType as BenefitTypeSchema } from 'meteor/idreesia-common/server/schemas/hr';

import type { BenefitTypeDocument } from './payment-types';

class BenefitTypes extends AggregatableCollection<BenefitTypeDocument> {
  constructor(name = 'hr-benefit-types', options = {}) {
    super(name, options);
    this.attachSchema(BenefitTypeSchema);
  }
}

export default new BenefitTypes();
