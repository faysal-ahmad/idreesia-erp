import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceFilledQuestionnaire as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceFilledQuestionnaireDocument } from './types';

/** What people answered, each time. Only added, never changed or removed. */
class CorrespondenceFilledQuestionnaires extends AggregatableCollection<CorrespondenceFilledQuestionnaireDocument> {
  constructor(name = 'correspondence-filled-questionnaires', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceFilledQuestionnaires();
