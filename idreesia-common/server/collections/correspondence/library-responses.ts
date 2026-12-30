import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceLibraryResponse as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceLibraryResponseDocument } from './types';

class CorrespondenceLibraryResponses extends AggregatableCollection<CorrespondenceLibraryResponseDocument> {
  constructor(name = 'correspondence-library-responses', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceLibraryResponses();
