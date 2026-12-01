import gql from 'graphql-tag';

export default gql`
type EmployeeRosterDayEmployeeType {
  employeeId: String
  name: String
  imageUrl: String
  imageThumbnailUrl: String
  addedForDay: Boolean
  # Normally on the roster, but off for the day (or moved to another job).
  off: Boolean
  movedToJobName: String
  # "full" or "half" when on approved leave that day.
  leave: String
  # Recorded by the attendance kiosk on locked days: present, late or absent.
  attendance: String
}

type EmployeeRosterDayType {
  date: String
  dayOfWeek: String
  # Today and earlier: the roster is fixed.
  locked: Boolean
  employees: [EmployeeRosterDayEmployeeType]
  addedEmployeeIds: [String]
  absentEmployeeIds: [String]
}

type EmployeeRosterDaysType {
  jobId: String
  startDate: String
  days: [EmployeeRosterDayType]
}

# One employee's month on one job, from the locked roster days. Days on full
# leave don't count towards attendance.
type EmployeeAttendanceSheetRowType {
  _id: String
  month: String
  employeeId: String
  name: String
  cnicNumber: String
  contactNumber: String
  imageUrl: String
  imageThumbnailUrl: String
  jobId: String
  jobName: String
  daysOnRoster: Int
  presentCount: Int
  lateCount: Int
  absentCount: Int
  unmarkedCount: Int
  leaveDays: Float
  percentage: Int
}

extend type Query {
  jobRosterDays(jobId: String!, startDate: String!, dayCount: Int): EmployeeRosterDaysType
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])

  # month is MM-yyyy; no job means every job.
  employeeAttendanceSheet(month: String!, jobId: String): [EmployeeAttendanceSheetRowType]
    @checkPermissions(permissions: [HR_VIEW_EMPLOYEES, HR_MANAGE_EMPLOYEES])

  # Current employees, to add to a job's roster for a day.
  pagedHrRosterEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])
}

extend type Mutation {
  setEmployeeDayOverride(
    jobId: String!
    date: String!
    addedEmployeeIds: [String!]
    absentEmployeeIds: [String!]
  ): Boolean
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES])
}
`;
