import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { AiQueryResult as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AiQueryResultDocument } from './ai-types';

class AiQueryResults extends AggregatableCollection<AiQueryResultDocument> {
  constructor(name = 'ai-query-results', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new AiQueryResults();
