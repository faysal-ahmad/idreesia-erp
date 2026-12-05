import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { HrFile as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { HrFileDocument } from './qms-types';

class HrFiles extends AggregatableCollection<HrFileDocument> {
  constructor(name = 'hr-files', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new HrFiles();
