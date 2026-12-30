import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceConversation as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceConversationDocument } from './types';

class CorrespondenceConversations extends AggregatableCollection<CorrespondenceConversationDocument> {
  constructor(name = 'correspondence-conversations', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceConversations();
