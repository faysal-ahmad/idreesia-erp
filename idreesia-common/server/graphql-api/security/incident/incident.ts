import gql from 'graphql-tag';

export default gql`
type SecurityIncidentPersonType {
  _id: String
  # victim, witness, suspect, reporter, responder or other
  role: String
  # A person on record; otherwise name, cnicNumber and phoneNumber.
  personId: String
  name: String
  cnicNumber: String
  phoneNumber: String
  notes: String

  person: PersonType
}

input SecurityIncidentPersonInput {
  role: String!
  personId: String
  name: String
  cnicNumber: String
  phoneNumber: String
  notes: String
}

type SecurityIncidentTimelineEntryType {
  _id: String
  at: String
  text: String
  by: String
}

type SecurityIncidentActionType {
  _id: String
  # containment, corrective or preventive
  type: String
  description: String
  ownerPersonId: String
  dueDate: String
  completedOn: String
  completedBy: String
  remarks: String

  owner: PersonType
  isOverdue: Boolean
}

type SecurityIncidentVerificationType {
  effective: Boolean
  remarks: String
  verifiedOn: String
  verifiedBy: String
}

type SecurityIncidentReopeningType {
  reason: String
  at: String
  by: String
}

type SecurityIncidentType {
  _id: String
  incidentNo: String
  title: String
  occurredAt: String
  reportedAt: String
  reportedBy: String
  categoryId: String
  # low, medium, high or critical
  severity: String
  # direct, inspection, drill or security-server-alert
  source: String
  sourceRefId: String
  eventId: String
  boothId: String
  areaId: String
  locationText: String
  riskId: String
  description: String
  immediateActionTaken: String
  people: [SecurityIncidentPersonType]
  timeline: [SecurityIncidentTimelineEntryType]
  investigatorPersonId: String
  findings: String
  rootCause: String
  rootCauseCategory: String
  contributingFactors: [String]
  isRestricted: Boolean
  # reported, investigating, action-planned, implemented, verified, closed or cancelled
  status: String
  actions: [SecurityIncidentActionType]
  verifications: [SecurityIncidentVerificationType]
  acknowledgedAt: String
  implementedAt: String
  noActionReason: String
  closedAt: String
  closedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  reopenings: [SecurityIncidentReopeningType]
  version: Int

  category: SecurityIncidentCategoryType
  event: SecurityEventType
  booth: SecurityBoothType
  area: SecurityAreaType
  investigator: PersonType
  risk: SecurityIncidentRiskType
  overdueActionCount: Int
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# The risk on the register an incident is an occurrence of: just enough to name it.
type SecurityIncidentRiskType {
  _id: String
  riskNo: String
  title: String
  status: String
}

type PagedSecurityIncidentType {
  totalResults: Int
  data: [SecurityIncidentType]
}

# Restricted incidents are hidden from everyone without SECURITY_VIEW_RESTRICTED_INCIDENTS.
extend type Query {
  pagedSecurityIncidents(
    statuses: [String]
    categoryId: String
    severity: String
    eventId: String
    boothId: String
    areaId: String
    riskId: String
    source: String
    personId: String
    text: String
    occurredFrom: String
    occurredTo: String
    overdueActions: Boolean
    onlyRestricted: Boolean
    pageIndex: String
    pageSize: String
  ): PagedSecurityIncidentType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS])
  securityIncidentById(_id: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_VIEW_INCIDENTS, SECURITY_MANAGE_INCIDENTS])

  # Visitors, karkuns and employees: people involved, investigators and action owners.
  pagedSecurityIncidentPeople(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS])

  # Active risks to link an incident to: the event's and the general ones.
  securityIncidentRiskOptions(eventId: String, text: String): [SecurityIncidentRiskType]
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS])
}

extend type Mutation {
  createSecurityIncident(
    title: String!
    occurredAt: String!
    categoryId: String!
    severity: String!
    eventId: String
    boothId: String
    areaId: String
    locationText: String
    riskId: String
    description: String!
    immediateActionTaken: String
    isRestricted: Boolean
    people: [SecurityIncidentPersonInput]
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS])
  updateSecurityIncident(
    _id: String!
    version: Int!
    title: String!
    occurredAt: String!
    categoryId: String!
    severity: String!
    eventId: String
    boothId: String
    areaId: String
    locationText: String
    riskId: String
    description: String!
    immediateActionTaken: String
    isRestricted: Boolean
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])

  addSecurityIncidentTimelineEntry(incidentId: String!, text: String!, at: String): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_REPORT_INCIDENTS, SECURITY_MANAGE_INCIDENTS])

  addSecurityIncidentPerson(
    incidentId: String!
    role: String!
    personId: String
    name: String
    cnicNumber: String
    phoneNumber: String
    notes: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  updateSecurityIncidentPerson(
    incidentId: String!
    entryId: String!
    role: String!
    personId: String
    name: String
    cnicNumber: String
    phoneNumber: String
    notes: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  removeSecurityIncidentPerson(incidentId: String!, entryId: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])

  updateSecurityIncidentInvestigation(
    _id: String!
    version: Int!
    investigatorPersonId: String
    findings: String
    rootCause: String
    rootCauseCategory: String
    contributingFactors: [String]
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])

  addSecurityIncidentAction(
    incidentId: String!
    type: String!
    description: String!
    ownerPersonId: String
    dueDate: String!
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  updateSecurityIncidentAction(
    incidentId: String!
    actionId: String!
    type: String!
    description: String!
    ownerPersonId: String
    dueDate: String!
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  removeSecurityIncidentAction(incidentId: String!, actionId: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  completeSecurityIncidentAction(
    incidentId: String!
    actionId: String!
    completedOn: String
    remarks: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])

  startSecurityIncidentInvestigation(_id: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  planSecurityIncidentActions(_id: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  markSecurityIncidentImplemented(_id: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  verifySecurityIncident(
    _id: String!
    effective: Boolean!
    verifiedOn: String
    remarks: String
  ): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  closeSecurityIncident(_id: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  closeSecurityIncidentWithoutAction(_id: String!, reason: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  cancelSecurityIncident(_id: String!, cancellationReason: String): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
  reopenSecurityIncident(_id: String!, reason: String!): SecurityIncidentType
    @checkPermissions(permissions: [SECURITY_MANAGE_INCIDENTS])
}
`;
