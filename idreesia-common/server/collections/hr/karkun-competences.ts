import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunCompetence as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunCompetenceDocument } from './karkun-qms-types';

class KarkunCompetences extends AggregatableCollection<KarkunCompetenceDocument> {
  constructor(name = 'hr-karkun-competences', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunCompetences();
