import { Mongo } from 'meteor/mongo';

import { EmployeeDayAttendance as EmployeeDayAttendanceSchema } from 'meteor/idreesia-common/server/schemas/hr';

class EmployeeDayAttendances extends Mongo.Collection {
  constructor(name = 'hr-employee-day-attendances', options = {}) {
    super(name, options);
    this.attachSchema(EmployeeDayAttendanceSchema);
  }
}

export default new EmployeeDayAttendances();
