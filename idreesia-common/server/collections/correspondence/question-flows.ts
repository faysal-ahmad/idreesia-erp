import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceQuestionFlow as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceQuestionFlowDocument } from './types';

class CorrespondenceQuestionFlows extends AggregatableCollection<CorrespondenceQuestionFlowDocument> {
  constructor(name = 'correspondence-question-flows', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceQuestionFlows();
