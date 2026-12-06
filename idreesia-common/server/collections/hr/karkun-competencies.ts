import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunCompetency as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunCompetencyDocument } from './karkun-qms-types';

class KarkunCompetencies extends AggregatableCollection<KarkunCompetencyDocument> {
  constructor(name = 'hr-karkun-competencies', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunCompetencies();
