import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { CorrespondenceQuestionnaire as Schema } from 'meteor/idreesia-common/server/schemas/correspondence';

import type { CorrespondenceQuestionnaireDocument } from './types';

class CorrespondenceQuestionnaires extends AggregatableCollection<CorrespondenceQuestionnaireDocument> {
  constructor(name = 'correspondence-questionnaires', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new CorrespondenceQuestionnaires();
