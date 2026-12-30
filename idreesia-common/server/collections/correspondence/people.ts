import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondencePerson as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondencePersonDocument } from './types';

class CorrespondencePeople extends AggregatableCollection<CorrespondencePersonDocument> {
  constructor(name = 'correspondence-people', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondencePeople();
