import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunInductionTemplate as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunInductionTemplateDocument } from './karkun-qms-types';

class KarkunInductionTemplates extends AggregatableCollection<KarkunInductionTemplateDocument> {
  constructor(name = 'hr-karkun-induction-templates', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunInductionTemplates();
