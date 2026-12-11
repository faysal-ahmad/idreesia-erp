import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { AiUsageLog as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AiUsageLogDocument } from './ai-types';

class AiUsageLogs extends AggregatableCollection<AiUsageLogDocument> {
  constructor(name = 'ai-usage-logs', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new AiUsageLogs();
