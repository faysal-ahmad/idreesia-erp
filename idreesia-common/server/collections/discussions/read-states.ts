import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { DiscussionReadState as Schema } from 'meteor/idreesia-common/server/schemas/discussions';

import type { DiscussionReadStateDocument } from './types';

class DiscussionReadStates extends AggregatableCollection<DiscussionReadStateDocument> {
  constructor(name = 'discussions-read-states', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new DiscussionReadStates();
