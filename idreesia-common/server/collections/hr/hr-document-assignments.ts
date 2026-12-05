import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrDocumentAssignment as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrDocumentAssignmentDocument } from './qms-types';

class HrDocumentAssignments extends AggregatableCollection<HrDocumentAssignmentDocument> {
  constructor(name = 'hr-document-assignments', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrDocumentAssignments();
