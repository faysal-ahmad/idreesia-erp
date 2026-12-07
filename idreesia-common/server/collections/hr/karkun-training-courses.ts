import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { KarkunTrainingCourse as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { KarkunTrainingCourseDocument } from './karkun-qms-types';

class KarkunTrainingCourses extends AggregatableCollection<KarkunTrainingCourseDocument> {
  constructor(name = 'hr-karkun-training-courses', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new KarkunTrainingCourses();
