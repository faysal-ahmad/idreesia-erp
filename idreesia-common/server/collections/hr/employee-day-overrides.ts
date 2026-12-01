import { Mongo } from 'meteor/mongo';

import { EmployeeDayOverride as EmployeeDayOverrideSchema } from 'meteor/idreesia-common/server/schemas/hr';

class EmployeeDayOverrides extends Mongo.Collection {
  constructor(name = 'hr-employee-day-overrides', options = {}) {
    super(name, options);
    this.attachSchema(EmployeeDayOverrideSchema);
  }
}

export default new EmployeeDayOverrides();
