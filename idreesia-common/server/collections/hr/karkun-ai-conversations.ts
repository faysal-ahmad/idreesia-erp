import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunAiConversation as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunAiConversationDocument } from './karkun-ai-types';

class KarkunAiConversations extends AggregatableCollection<KarkunAiConversationDocument> {
  constructor(name = 'hr-karkun-ai-conversations', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunAiConversations();
