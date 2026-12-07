import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunDocumentRevision as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunDocumentRevisionDocument } from './karkun-qms-types';

class KarkunDocumentRevisions extends AggregatableCollection<KarkunDocumentRevisionDocument> {
  constructor(name = 'hr-karkun-document-revisions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunDocumentRevisions();
