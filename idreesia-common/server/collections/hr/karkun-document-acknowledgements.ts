import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunDocumentAcknowledgement as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunDocumentAcknowledgementDocument } from './karkun-qms-types';

class KarkunDocumentAcknowledgements extends AggregatableCollection<KarkunDocumentAcknowledgementDocument> {
  constructor(name = 'hr-karkun-document-acknowledgements', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunDocumentAcknowledgements();
