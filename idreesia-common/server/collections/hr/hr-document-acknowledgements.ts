import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrDocumentAcknowledgement as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrDocumentAcknowledgementDocument } from './qms-types';

class HrDocumentAcknowledgements extends AggregatableCollection<HrDocumentAcknowledgementDocument> {
  constructor(name = 'hr-document-acknowledgements', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrDocumentAcknowledgements();
