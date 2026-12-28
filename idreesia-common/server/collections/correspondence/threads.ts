import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceThread as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceThreadDocument } from './types';

class CorrespondenceThreads extends AggregatableCollection<CorrespondenceThreadDocument> {
  constructor(name = 'correspondence-threads', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceThreads();
