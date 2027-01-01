import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { SecurityAiChat as Schema } from 'meteor/idreesia-common/server/schemas/security';

import type { SecurityAiChatDocument } from './ai-types';

/** Threads with the AI assistant. Each belongs to one user. */
class SecurityAiChats extends AggregatableCollection<SecurityAiChatDocument> {
  constructor(name = 'security-ai-chats', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new SecurityAiChats();
