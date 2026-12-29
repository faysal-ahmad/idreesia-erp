import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceRelationship as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceRelationshipDocument } from './types';

class CorrespondenceRelationships extends AggregatableCollection<CorrespondenceRelationshipDocument> {
  constructor(name = 'correspondence-relationships', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceRelationships();
