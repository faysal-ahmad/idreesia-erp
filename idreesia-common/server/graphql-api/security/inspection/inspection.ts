import gql from 'graphql-tag';

export default gql`
type SecurityInspectionChecklistItemType {
  _id: String
  title: String
  guidance: String
}

type SecurityInspectionChecklistType {
  _id: String
  name: String
  items: [SecurityInspectionChecklistItemType]
  isActive: Boolean
  usageCount: Int
  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

input SecurityInspectionChecklistItemInput {
  _id: String
  title: String!
  guidance: String
}

type SecurityInspectionFindingType {
  _id: String
  itemId: String
  title: String
  guidance: String
  # pass, fail or not-applicable
  result: String
  notes: String
  incidentId: String
  # The raised incident, for users who may see it.
  incident: SecurityIncidentType
}

type SecurityInspectionType {
  _id: String
  inspectionNo: String
  title: String
  checklistId: String
  checklistName: String
  inspectionDate: String
  inspectorPersonId: String
  boothId: String
  areaId: String
  eventId: String
  # planned, in-progress, completed or cancelled
  status: String
  findings: [SecurityInspectionFindingType]
  startedAt: String
  startedBy: String
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  inspector: PersonType
  booth: SecurityBoothType
  area: SecurityAreaType
  event: SecurityEventType
  failedCount: Int
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedSecurityInspectionType {
  totalResults: Int
  data: [SecurityInspectionType]
}

extend type Query {
  allSecurityInspectionChecklists: [SecurityInspectionChecklistType]
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  pagedSecurityInspections(
    statuses: [String]
    checklistId: String
    boothId: String
    areaId: String
    eventId: String
    withFailures: Boolean
    text: String
    dateFrom: String
    dateTo: String
    pageIndex: String
    pageSize: String
  ): PagedSecurityInspectionType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
  securityInspectionById(_id: String!): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_INSPECTIONS])
}

extend type Mutation {
  createSecurityInspectionChecklist(
    name: String!
    items: [SecurityInspectionChecklistItemInput]!
    isActive: Boolean!
  ): SecurityInspectionChecklistType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  updateSecurityInspectionChecklist(
    _id: String!
    name: String!
    items: [SecurityInspectionChecklistItemInput]!
    isActive: Boolean!
  ): SecurityInspectionChecklistType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  removeSecurityInspectionChecklist(_id: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])

  createSecurityInspection(
    checklistId: String!
    title: String!
    inspectionDate: String!
    inspectorPersonId: String
    boothId: String
    areaId: String
    eventId: String
  ): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  updateSecurityInspection(
    _id: String!
    version: Int!
    title: String!
    inspectionDate: String!
    inspectorPersonId: String
    boothId: String
    areaId: String
    eventId: String
  ): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  startSecurityInspection(_id: String!): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  recordSecurityInspectionFinding(
    inspectionId: String!
    findingId: String!
    result: String
    notes: String
  ): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  completeSecurityInspection(_id: String!): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  cancelSecurityInspection(_id: String!, reason: String!): SecurityInspectionType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
  # Raises a failed finding as a procedure breach incident; returns the incident.
  raiseSecurityIncidentFromInspectionFinding(
    inspectionId: String!
    findingId: String!
    severity: String!
    description: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INSPECTIONS])
}
`;
