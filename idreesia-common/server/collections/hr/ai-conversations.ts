import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { AiConversation as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { AiConversationDocument } from './ai-types';

class AiConversations extends AggregatableCollection<AiConversationDocument> {
  constructor(name = 'ai-conversations', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new AiConversations();
