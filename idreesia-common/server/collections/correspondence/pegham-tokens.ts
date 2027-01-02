import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondencePeghamToken as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondencePeghamTokenDocument } from './types';

class CorrespondencePeghamTokens extends AggregatableCollection<CorrespondencePeghamTokenDocument> {
  constructor(name = 'correspondence-pegham-tokens', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondencePeghamTokens();
