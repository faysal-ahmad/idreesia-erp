import gql from 'graphql-tag';

export default gql`
type SecurityEventReportCountType {
  key: String
  label: String
  count: Int
}

type SecurityEventReportHourType {
  hour: Int
  count: Int
}

# An event's incidents in figures. Restricted incidents count only for users who may see them.
type SecurityEventIncidentReportType {
  eventId: String
  event: SecurityEventType
  total: Int
  open: Int
  closed: Int
  cancelled: Int
  averageHoursToClose: Float
  byCategory: [SecurityEventReportCountType]
  bySeverity: [SecurityEventReportCountType]
  byArea: [SecurityEventReportCountType]
  byBooth: [SecurityEventReportCountType]
  byHour: [SecurityEventReportHourType]
  incidents: [SecurityIncidentType]
  lessonsLearned: String
  lessonsUpdatedAt: String
  lessonsUpdatedBy: String
}

extend type Query {
  securityEventIncidentReport(eventId: String!): SecurityEventIncidentReportType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS])
}

extend type Mutation {
  updateSecurityEventLessonsLearned(eventId: String!, lessonsLearned: String): SecurityEventIncidentReportType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
}
`;
