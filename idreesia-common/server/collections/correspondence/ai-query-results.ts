import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceAiQueryResult as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceAiQueryResultDocument } from './ai-types';

/** The rows of the AI assistant's queries, for the tables below its answers. */
class CorrespondenceAiQueryResults extends AggregatableCollection<CorrespondenceAiQueryResultDocument> {
  constructor(name = 'correspondence-ai-query-results', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceAiQueryResults();
