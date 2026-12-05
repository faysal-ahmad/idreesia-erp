import gql from 'graphql-tag';

export default gql`
type NcrActionType {
  _id: String
  description: String
  ownerPersonId: String
  dueDate: String
  completedOn: String
  completedBy: String
  remarks: String

  owner: HrEmployeeType
  isOverdue: Boolean
}

type NcrVerificationType {
  effective: Boolean
  remarks: String
  verifiedOn: String
  verifiedBy: String
}

type NcrType {
  _id: String
  ncrNo: String
  title: String
  raisedOn: String
  personId: String
  jobId: String
  # audit, appraisal, complaint, incident, grievance or other
  source: String
  sourceRefId: String
  # minor, major or critical
  severity: String
  description: String
  rootCause: String
  isRestricted: Boolean
  # open, investigating, action-planned, implemented, verified, closed or cancelled
  status: String
  actions: [NcrActionType]
  verifications: [NcrVerificationType]
  closedAt: String
  closedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  person: HrEmployeeType
  job: JobType
  overdueActionCount: Int
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedNcrType {
  totalResults: Int
  data: [NcrType]
}

# Restricted NCRs are hidden from everyone without HR_VIEW_RESTRICTED_CAPA.
extend type Query {
  pagedNcrs(
    statuses: [String]
    severity: String
    source: String
    personId: String
    overdueActions: Boolean
    pageIndex: String
    pageSize: String
  ): PagedNcrType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_CAPA])
  ncrById(_id: String!): NcrType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_CAPA])

  # Current employees, to say who an NCR is about or who owns an action.
  pagedNcrEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
}

extend type Mutation {
  createNcr(
    title: String!
    raisedOn: String
    personId: String
    jobId: String
    source: String!
    severity: String!
    description: String!
    rootCause: String
    isRestricted: Boolean
  ): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  updateNcr(
    _id: String!
    version: Int!
    title: String!
    raisedOn: String
    personId: String
    jobId: String
    source: String!
    severity: String!
    description: String!
    rootCause: String
    isRestricted: Boolean
  ): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])

  addNcrAction(ncrId: String!, description: String!, ownerPersonId: String, dueDate: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  updateNcrAction(
    ncrId: String!
    actionId: String!
    description: String!
    ownerPersonId: String
    dueDate: String!
  ): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  removeNcrAction(ncrId: String!, actionId: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  completeNcrAction(ncrId: String!, actionId: String!, completedOn: String, remarks: String): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])

  startNcrInvestigation(_id: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  planNcrActions(_id: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  markNcrImplemented(_id: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  verifyNcr(_id: String!, effective: Boolean!, verifiedOn: String, remarks: String): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  closeNcr(_id: String!): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
  cancelNcr(_id: String!, cancellationReason: String): NcrType
    @checkPermissions(permissions: [HR_MANAGE_CAPA])
}
`;
