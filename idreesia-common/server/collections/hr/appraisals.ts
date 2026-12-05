import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Appraisal as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AppraisalDocument } from './qms-types';

class Appraisals extends AggregatableCollection<AppraisalDocument> {
  constructor(name = 'hr-appraisals', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new Appraisals();
