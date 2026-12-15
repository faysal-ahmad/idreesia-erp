import gql from 'graphql-tag';

export default gql`
type SecurityQmsCountType {
  key: String
  label: String
  count: Int
}

type SecurityQmsHeatCellType {
  # 0 = Monday
  day: Int
  hour: Int
  count: Int
}

type SecurityQmsMonthType {
  # YYYY-MM
  month: String
  reported: Int
  closed: Int
}

type SecurityQmsIncidentFiguresType {
  total: Int
  open: Int
  closed: Int
  cancelled: Int
  meanHoursToAcknowledge: Float
  meanHoursToClose: Float
  byCategory: [SecurityQmsCountType]
  bySeverity: [SecurityQmsCountType]
  byArea: [SecurityQmsCountType]
  byBooth: [SecurityQmsCountType]
  heatmap: [SecurityQmsHeatCellType]
  monthly: [SecurityQmsMonthType]
}

type SecurityQmsActionOwnerType {
  personId: String
  name: String
  open: Int
  overdue: Int
}

type SecurityQmsRepeatPersonType {
  personId: String
  name: String
  count: Int
}

type SecurityQmsRiskFiguresType {
  active: Int
  reviewOverdue: Int
  byLevel: [SecurityQmsCountType]
}

type SecurityQmsInspectionFiguresType {
  completed: Int
  withFailures: Int
  drills: Int
}

type SecurityQmsAlertType {
  key: String
  count: Int
  message: String
}

# Each part is null when the user may not see what it is made of.
type SecurityQmsDashboardType {
  dateFrom: String
  dateTo: String
  eventId: String
  incidents: SecurityQmsIncidentFiguresType
  actionsByOwner: [SecurityQmsActionOwnerType]
  repeatPeople: [SecurityQmsRepeatPersonType]
  risks: SecurityQmsRiskFiguresType
  inspections: SecurityQmsInspectionFiguresType
  alerts: [SecurityQmsAlertType]
}

type SecurityQmsSettingsType {
  restrictionExpiryWarningDays: Int
  drillIntervalDays: Int
  updatedAt: String
  updatedBy: String
}

extend type Query {
  securityQmsDashboard(dateFrom: String, dateTo: String, eventId: String): SecurityQmsDashboardType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS, SECURITY_MANAGE_INSPECTIONS])
  securityQmsSettings: SecurityQmsSettingsType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS, SECURITY_VIEW_RESTRICTIONS, SECURITY_MANAGE_RESTRICTIONS, SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS, SECURITY_MANAGE_INSPECTIONS, SECURITY_MANAGE_SETUP_DATA])
}

extend type Mutation {
  updateSecurityQmsSettings(restrictionExpiryWarningDays: Int!, drillIntervalDays: Int!): SecurityQmsSettingsType
    @checkPermissions(permissions: [SECURITY_MANAGE_SETUP_DATA])
}
`;
