import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceEntry as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceEntryDocument } from './types';

/** The timelines of conversations. Entries are only added, never changed or removed. */
class CorrespondenceEntries extends AggregatableCollection<CorrespondenceEntryDocument> {
  constructor(name = 'correspondence-entries', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceEntries();
