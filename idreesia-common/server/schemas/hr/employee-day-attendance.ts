import SimpleSchema from 'simpl-schema';

import { identifiable, timestamps } from '../common';

export const EMPLOYEE_ATTENDANCE_STATUSES = ['present', 'late', 'absent'] as const;

// Who was on a job's roster on one date, and how each employee attended.
// Created at the start of the day, after which the roster for that day can
// no longer change.
export default new SimpleSchema({
  jobId: {
    type: String,
  },
  date: {
    type: String,
  },
  employees: {
    type: Array,
  },
  'employees.$': {
    type: Object,
  },
  'employees.$.employeeId': {
    type: String,
  },
  'employees.$.name': {
    type: String,
  },
  'employees.$.attendance': {
    type: String,
    optional: true,
    allowedValues: [...EMPLOYEE_ATTENDANCE_STATUSES],
  },
  'employees.$.attendanceUpdatedAt': {
    type: Date,
    optional: true,
  },
  'employees.$.attendanceUpdatedBy': {
    type: String,
    optional: true,
  },
  // When the employee checked in / out at the attendance kiosk. A daily job
  // marks the day's attendance from the check-in.
  'employees.$.checkInAt': {
    type: Date,
    optional: true,
  },
  'employees.$.checkOutAt': {
    type: Date,
    optional: true,
  },
})
  .extend(identifiable)
  .extend(timestamps);
