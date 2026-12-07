import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunDocument as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunDocumentDocument } from './karkun-qms-types';

class KarkunDocuments extends AggregatableCollection<KarkunDocumentDocument> {
  constructor(name = 'hr-karkun-documents', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunDocuments();
