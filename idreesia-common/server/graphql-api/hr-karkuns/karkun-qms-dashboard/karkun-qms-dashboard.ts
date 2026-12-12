import gql from 'graphql-tag';

export default gql`
type HrKarkunQmsCompetenceFiguresType {
  required: Int
  met: Int
  coveragePercent: Float
  expiring: Int
  expired: Int
  missing: Int
}

# Marked attendance only (present, late, absent).
type HrKarkunQmsAttendanceFiguresType {
  marked: Int
  present: Int
  late: Int
  absent: Int
  presentPercent: Float
  latePercent: Float
  absentPercent: Float
}

type HrKarkunQmsDutyFiguresType {
  dutyId: String
  # Karkuns on the duty's teams.
  karkuns: Int
  required: Int
  met: Int
  coveragePercent: Float
  missing: Int
  expiring: Int
  expired: Int
  # The last 90 days.
  attendance: HrKarkunQmsAttendanceFiguresType

  duty: DutyType
}

type HrKarkunQmsTrainingFiguresType {
  # This year.
  sessionsCompleted: Int
  karkunsTrained: Int
}

type HrKarkunQmsDocumentFiguresType {
  active: Int
  audience: Int
  acknowledged: Int
  acknowledgementPercent: Float
  reviewDue: Int
}

type HrKarkunQmsInductionFiguresType {
  open: Int
  # Open more than 30 days.
  overdue: Int
}

type HrKarkunQmsCapaFiguresType {
  # Every NCR not yet closed (or cancelled), those awaiting closure included.
  openNcrs: Int
  # Verified, waiting to be closed.
  awaitingClosure: Int
  overdueActions: Int
}

type HrKarkunQmsAttendanceWindowType {
  # YYYY-MM-DD (Karachi), the last 90 days.
  fromDate: String
  toDate: String
  marked: Int
  present: Int
  late: Int
  absent: Int
  presentPercent: Float
  latePercent: Float
  absentPercent: Float
  # Karkuns on the teams with no day on duty (present or late) in the window.
  karkunsWithoutDuty: Int
  karkunsWithoutDutyIds: [String]
}

type HrKarkunQmsAlertType {
  key: String
  count: Int
  message: String
}

type HrKarkunQmsDashboardType {
  asOf: String
  # Karkuns on the teams of the duty (or of every non-mehfil duty).
  activeKarkuns: Int
  competence: HrKarkunQmsCompetenceFiguresType
  perDuty: [HrKarkunQmsDutyFiguresType]
  training: HrKarkunQmsTrainingFiguresType
  documents: HrKarkunQmsDocumentFiguresType
  inductions: HrKarkunQmsInductionFiguresType
  capa: HrKarkunQmsCapaFiguresType
  attendance: HrKarkunQmsAttendanceWindowType
  # For the duty when one is given, else across every duty.
  alerts: [HrKarkunQmsAlertType]
}

# Restricted NCRs only count for users with HR_KARKUNS_VIEW_RESTRICTED_CAPA.
extend type Query {
  hrKarkunQmsDashboard(dutyId: String): HrKarkunQmsDashboardType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS])
  hrKarkunQmsAlerts: [HrKarkunQmsAlertType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS])
}
`;
