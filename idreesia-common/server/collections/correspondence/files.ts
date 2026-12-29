import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceFile as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceFileDocument } from './types';

class CorrespondenceFiles extends AggregatableCollection<CorrespondenceFileDocument> {
  constructor(name = 'correspondence-files', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceFiles();
