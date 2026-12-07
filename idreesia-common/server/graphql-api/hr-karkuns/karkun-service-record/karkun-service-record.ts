import gql from 'graphql-tag';

export default gql`
type HrKarkunServiceTeamType {
  teamId: String
  teamName: String
  dutyId: String
  # The location and shift the team covers, if assigned.
  locationId: String
  shiftId: String
  isCoordinator: Boolean

  duty: DutyType
  location: DutyLocationType
  shift: DutyShiftType
}

type HrKarkunServiceAttendanceFiguresType {
  # Distinct dates on a day's duty.
  daysOnDuty: Int
  # Shifts on duty (a day can have more than one).
  shifts: Int
  present: Int
  late: Int
  absent: Int
  unmarked: Int
  # Present or late, out of the shifts with attendance marked.
  reliabilityPercent: Float
}

type HrKarkunServiceAttendanceType {
  # YYYY-MM-DD
  firstDutyDate: String
  lastDutyDate: String
  allTime: HrKarkunServiceAttendanceFiguresType
  lastTwelveMonths: HrKarkunServiceAttendanceFiguresType
}

type HrKarkunServiceTrainingSessionType {
  sessionId: String
  courseId: String
  title: String
  scheduledOn: String
  # present or absent
  attendance: String
  # pass, fail or n/a
  result: String
}

type HrKarkunServiceTrainingType {
  sessionsAttended: Int
  sessionsPassed: Int
  # Completed sessions the karkun was on, newest first.
  sessions: [HrKarkunServiceTrainingSessionType]
}

type HrKarkunServiceDocumentsType {
  # Active documents with an approved revision that apply to the karkun.
  applicable: Int
  # Of those, how many have the current revision acknowledged.
  acknowledged: Int
}

type HrKarkunServiceRecordType {
  personId: String
  teams: [HrKarkunServiceTeamType]
  attendance: HrKarkunServiceAttendanceType
  training: HrKarkunServiceTrainingType
  # Current competence records that haven't expired.
  currentCompetences: Int
  inductionsCompleted: Int
  documents: HrKarkunServiceDocumentsType

  person: PersonType
}

extend type Query {
  hrKarkunServiceRecord(personId: String!): HrKarkunServiceRecordType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_COMPETENCE, HR_KARKUNS_MANAGE_TRAINING, HR_KARKUNS_MANAGE_DOCUMENTS, HR_KARKUNS_MANAGE_CAPA])
}
`;
