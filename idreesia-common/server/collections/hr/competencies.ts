import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { Competency as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { CompetencyDocument } from './qms-types';

class Competencies extends AggregatableCollection<CompetencyDocument> {
  constructor(name = 'hr-competencies', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new Competencies();
