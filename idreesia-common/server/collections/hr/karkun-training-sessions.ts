import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunTrainingSession as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunTrainingSessionDocument } from './karkun-qms-types';

class KarkunTrainingSessions extends AggregatableCollection<KarkunTrainingSessionDocument> {
  constructor(name = 'hr-karkun-training-sessions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunTrainingSessions();
