import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityFile as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityFileDocument } from './incident-types';

class SecurityFiles extends AggregatableCollection<SecurityFileDocument> {
  constructor(name = 'security-files', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityFiles();
