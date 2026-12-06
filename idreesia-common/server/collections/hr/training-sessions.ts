import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { TrainingSession as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { TrainingSessionDocument } from './qms-types';

class TrainingSessions extends AggregatableCollection<TrainingSessionDocument> {
  constructor(name = 'hr-training-sessions', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new TrainingSessions();
