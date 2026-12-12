import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunAiQueryResult as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunAiQueryResultDocument } from './karkun-ai-types';

class KarkunAiQueryResults extends AggregatableCollection<KarkunAiQueryResultDocument> {
  constructor(name = 'hr-karkun-ai-query-results', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunAiQueryResults();
