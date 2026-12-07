import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunFile as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunFileDocument } from './karkun-qms-types';

class KarkunFiles extends AggregatableCollection<KarkunFileDocument> {
  constructor(name = 'hr-karkun-files', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunFiles();
