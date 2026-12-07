import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { TrainingCourse as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { TrainingCourseDocument } from './qms-types';

class TrainingCourses extends AggregatableCollection<TrainingCourseDocument> {
  constructor(name = 'hr-training-courses', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new TrainingCourses();
