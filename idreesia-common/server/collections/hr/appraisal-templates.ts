import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { AppraisalTemplate as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AppraisalTemplateDocument } from './qms-types';

class AppraisalTemplates extends AggregatableCollection<AppraisalTemplateDocument> {
  constructor(name = 'hr-appraisal-templates', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new AppraisalTemplates();
