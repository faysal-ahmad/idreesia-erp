import gql from 'graphql-tag';

export default gql`
type EmployeeRosterDayEmployeeType {
  employeeId: String
  name: String
  imageUrl: String
  imageThumbnailUrl: String
  # On the roster, but on approved full day leave.
  off: Boolean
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
    @checkPermissions(permissions: [HR_VIEW_TIME_ATTENDANCE, HR_MANAGE_LEAVES, HR_APPROVE_LEAVES])

  # month is MM-yyyy; no job means every job.
  employeeAttendanceSheet(month: String!, jobId: String): [EmployeeAttendanceSheetRowType]
    @checkPermissions(permissions: [HR_VIEW_TIME_ATTENDANCE, HR_MANAGE_LEAVES, HR_APPROVE_LEAVES])
}
`;
