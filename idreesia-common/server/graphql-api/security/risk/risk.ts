import gql from 'graphql-tag';

export default gql`
type SecurityRiskReviewType {
  at: String
  by: String
  notes: String
}

type SecurityRiskType {
  _id: String
  riskNo: String
  title: String
  description: String
  eventId: String
  areaId: String
  likelihood: Int
  impact: Int
  # likelihood × impact, and its level: low, medium, high or critical
  score: Int
  level: String
  controls: [String]
  residualLikelihood: Int
  residualImpact: Int
  residualScore: Int
  residualLevel: String
  ownerPersonId: String
  reviewDate: String
  reviewOverdue: Boolean
  reviews: [SecurityRiskReviewType]
  # active or closed
  status: String
  closedAt: String
  closedBy: String
  closureReason: String
  version: Int

  event: SecurityEventType
  area: SecurityAreaType
  owner: PersonType
  # The incidents linked to it; null for users who can not see incidents.
  incidents: [SecurityIncidentType]

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedSecurityRiskType {
  totalResults: Int
  data: [SecurityRiskType]
}

type SecurityEventRiskAssessmentRiskType {
  risk: SecurityRiskType
  incidentCount: Int
}

# An event's risks set against the incidents that happened at it.
type SecurityEventRiskAssessmentType {
  eventId: String
  risks: [SecurityEventRiskAssessmentRiskType]
  totalIncidents: Int
  linkedToEventRisks: Int
  linkedToOtherRisks: Int
  unforeseenIncidents: Int
}

extend type Query {
  pagedSecurityRisks(
    statuses: [String]
    level: String
    eventId: String
    areaId: String
    reviewOverdue: Boolean
    text: String
    pageIndex: String
    pageSize: String
  ): PagedSecurityRiskType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS])
  securityRiskById(_id: String!): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS])
  securityEventRiskAssessment(eventId: String!): SecurityEventRiskAssessmentType
    @checkPermissions(permissions: [SECURITY_VIEW_QMS, SECURITY_MANAGE_RISKS])

  # Visitors, karkuns and employees: risk owners, inspectors and drill coordinators.
  pagedSecurityQmsPeople(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS, SECURITY_MANAGE_INSPECTIONS])
}

extend type Mutation {
  createSecurityRisk(
    title: String!
    description: String
    eventId: String
    areaId: String
    likelihood: Int!
    impact: Int!
    controls: [String]
    residualLikelihood: Int
    residualImpact: Int
    ownerPersonId: String
    reviewDate: String
  ): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
  updateSecurityRisk(
    _id: String!
    version: Int!
    title: String!
    description: String
    eventId: String
    areaId: String
    likelihood: Int!
    impact: Int!
    controls: [String]
    residualLikelihood: Int
    residualImpact: Int
    ownerPersonId: String
    reviewDate: String
  ): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
  reviewSecurityRisk(_id: String!, version: Int!, notes: String, nextReviewDate: String): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
  closeSecurityRisk(_id: String!, version: Int!, reason: String!): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
  reopenSecurityRisk(_id: String!, version: Int!): SecurityRiskType
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
  # Copies an event's active risks into another event's assessment; returns how many.
  copySecurityEventRisks(fromEventId: String!, toEventId: String!): Int
    @checkPermissions(permissions: [SECURITY_MANAGE_RISKS])
}
`;
