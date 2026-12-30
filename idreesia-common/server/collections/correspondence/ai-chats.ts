import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceAiChat as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceAiChatDocument } from './ai-types';

/** Threads with the AI assistant. Each belongs to one user. */
class CorrespondenceAiChats extends AggregatableCollection<CorrespondenceAiChatDocument> {
  constructor(name = 'correspondence-ai-chats', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceAiChats();
