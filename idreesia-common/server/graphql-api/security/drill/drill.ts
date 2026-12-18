import gql from 'graphql-tag';

export default gql`
type SecurityDrillType {
  _id: String
  drillNo: String
  # evacuation, fire, lockdown, medical or other
  drillType: String
  title: String
  eventId: String
  areaId: String
  conductedAt: String
  coordinatorPersonId: String
  participants: Int
  durationMinutes: Int
  observations: String
  # satisfactory, needs-improvement or failed
  outcome: String
  incidentIds: [String]
  version: Int

  event: SecurityEventType
  area: SecurityAreaType
  coordinator: PersonType
  # The raised incidents the user may see; null for users who can not see incidents.
  incidents: [SecurityIncidentType]
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedSecurityDrillType {
  totalResults: Int
  data: [SecurityDrillType]
}

extend type Query {
  pagedSecurityDrills(
    drillType: String
    outcome: String
    eventId: String
    areaId: String
    text: String
    dateFrom: String
    dateTo: String
    pageIndex: String
    pageSize: String
  ): PagedSecurityDrillType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  securityDrillById(_id: String!): SecurityDrillType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
}

extend type Mutation {
  createSecurityDrill(
    drillType: String!
    title: String!
    eventId: String
    areaId: String
    conductedAt: String!
    coordinatorPersonId: String
    participants: Int
    durationMinutes: Int
    observations: String
    outcome: String!
  ): SecurityDrillType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  updateSecurityDrill(
    _id: String!
    version: Int!
    drillType: String!
    title: String!
    eventId: String
    areaId: String
    conductedAt: String!
    coordinatorPersonId: String
    participants: Int
    durationMinutes: Int
    observations: String
    outcome: String!
  ): SecurityDrillType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  # Raises a problem the drill showed up as a procedure breach incident; returns the incident.
  raiseSecurityIncidentFromDrill(
    drillId: String!
    title: String!
    severity: String!
    description: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
}
`;
