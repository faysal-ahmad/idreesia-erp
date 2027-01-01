import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityAiQueryResult as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityAiQueryResultDocument } from './ai-types';

/** The rows of the AI assistant's queries, for the tables below its answers. */
class SecurityAiQueryResults extends AggregatableCollection<SecurityAiQueryResultDocument> {
  constructor(name = 'security-ai-query-results', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityAiQueryResults();
