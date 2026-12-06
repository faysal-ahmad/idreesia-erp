import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrDocument as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrDocumentDocument } from './qms-types';

class HrDocuments extends AggregatableCollection<HrDocumentDocument> {
  constructor(name = 'hr-documents', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrDocuments();
