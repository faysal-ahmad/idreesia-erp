import gql from 'graphql-tag';

export default gql`
type DutyPlanWeekSlotType {
  shiftId: String
  teamId: String
  teamName: String
  startDate: String
}

type DutyPlanWeekType {
  shifts: [DutyShiftType]
  slots: [DutyPlanWeekSlotType]
}

type DutyPlanDaysKarkunType {
  karkunId: String
  name: String
  off: Boolean
  imageUrl: String
  imageThumbnailUrl: String
  attendance: String
}

type DutyPlanDaysSlotType {
  shiftId: String
  shiftName: String
  teamName: String
  teamKarkuns: [DutyPlanDaysKarkunType]
  addedKarkuns: [DutyPlanDaysKarkunType]
  addedKarkunIds: [String]
  absentKarkunIds: [String]
}

type DutyPlanDaysDayType {
  date: String
  dayOfWeek: String
  locked: Boolean
  slots: [DutyPlanDaysSlotType]
}

type DutyPlanDaysType {
  startDate: String
  days: [DutyPlanDaysDayType]
}

type DutyAttendanceSheetRowType {
  _id: String
  month: String
  karkunId: String
  name: String
  dutyId: String
  locationId: String
  shiftId: String
  shiftName: String
  daysOnDuty: Int
  presentCount: Int
  lateCount: Int
  absentCount: Int
  unmarkedCount: Int
  percentage: Int

  karkun: PersonType
  duty: DutyType
  location: DutyLocationType
}

extend type Query {
  dutyPlanWeek(dutyId: String!, locationId: String!): DutyPlanWeekType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_TIME_ATTENDANCE, HR_MANAGE_KARKUNS])
  dutyPlanDays(
    dutyId: String!
    locationId: String!
    startDate: String!
  ): DutyPlanDaysType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_TIME_ATTENDANCE, HR_MANAGE_KARKUNS])
  dutyAttendanceSheet(
    month: String!
    dutyId: String!
    locationId: String
    shiftId: String
  ): [DutyAttendanceSheetRowType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_TIME_ATTENDANCE, HR_MANAGE_KARKUNS])
  # The karkun page's Attendance Sheets tab: attendance permission only.
  karkunDutyAttendanceSheet(karkunId: String!): [DutyAttendanceSheetRowType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_TIME_ATTENDANCE])
}

extend type Mutation {
  setDutyDayOverride(
    dutyId: String!
    locationId: String!
    shiftId: String!
    date: String!
    addedKarkunIds: [String!]
    absentKarkunIds: [String!]
  ): Boolean
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS])
}
`;
