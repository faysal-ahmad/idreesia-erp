import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunDocumentAssignment as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunDocumentAssignmentDocument } from './karkun-qms-types';

class KarkunDocumentAssignments extends AggregatableCollection<KarkunDocumentAssignmentDocument> {
  constructor(name = 'hr-karkun-document-assignments', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunDocumentAssignments();
