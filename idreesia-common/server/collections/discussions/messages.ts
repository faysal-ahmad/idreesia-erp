import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { DiscussionMessage as Schema } from 'meteor/idreesia-common/server/schemas/discussions';

import type { DiscussionMessageDocument } from './types';

class DiscussionMessages extends AggregatableCollection<DiscussionMessageDocument> {
  constructor(name = 'discussions-messages', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new DiscussionMessages();
