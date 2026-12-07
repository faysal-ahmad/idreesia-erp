import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrDocumentRevision as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrDocumentRevisionDocument } from './qms-types';

class HrDocumentRevisions extends AggregatableCollection<HrDocumentRevisionDocument> {
  constructor(name = 'hr-document-revisions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrDocumentRevisions();
