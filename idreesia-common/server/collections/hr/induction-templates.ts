import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { InductionTemplate as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { InductionTemplateDocument } from './qms-types';

class InductionTemplates extends AggregatableCollection<InductionTemplateDocument> {
  constructor(name = 'hr-induction-templates', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new InductionTemplates();
