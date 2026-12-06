import { AggregatableCollection } from 'meteor/idreesia-common/server/collections';
import { EmployeeCompetence as Schema } from 'meteor/idreesia-common/server/schemas/hr';

import type { EmployeeCompetenceDocument } from './qms-types';

class EmployeeCompetences extends AggregatableCollection<EmployeeCompetenceDocument> {
  constructor(name = 'hr-employee-competences', options = {}) {
    super(name, options);
    this.attachSchema(Schema);
  }
}

export default new EmployeeCompetences();
