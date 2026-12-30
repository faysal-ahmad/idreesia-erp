import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceIssueCategory as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceIssueCategoryDocument } from './types';

class CorrespondenceIssueCategories extends AggregatableCollection<CorrespondenceIssueCategoryDocument> {
  constructor(name = 'correspondence-issue-categories', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceIssueCategories();
