import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceInbox as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceInboxDocument } from './types';

class CorrespondenceInboxes extends AggregatableCollection<CorrespondenceInboxDocument> {
  constructor(name = 'correspondence-inboxes', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceInboxes();
