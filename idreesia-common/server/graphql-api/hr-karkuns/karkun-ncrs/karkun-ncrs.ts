import gql from 'graphql-tag';

export default gql`
type HrKarkunNcrActionType {
  _id: String
  description: String
  ownerPersonId: String
  dueDate: String
  completedOn: String
  completedBy: String
  remarks: String

  owner: PersonType
  isOverdue: Boolean
}

type HrKarkunNcrVerificationType {
  effective: Boolean
  remarks: String
  verifiedOn: String
  verifiedBy: String
}

type HrKarkunNcrType {
  _id: String
  ncrNo: String
  title: String
  raisedOn: String
  dutyId: String
  # A location of the duty.
  locationId: String
  # The karkun it is about.
  personId: String
  # audit, incident, complaint, grievance or other
  source: String
  sourceRefId: String
  # minor, major or critical
  severity: String
  description: String
  rootCause: String
  isRestricted: Boolean
  # open, investigating, action-planned, implemented, verified, closed or cancelled
  status: String
  actions: [HrKarkunNcrActionType]
  verifications: [HrKarkunNcrVerificationType]
  closedAt: String
  closedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  duty: DutyType
  location: DutyLocationType
  person: PersonType
  overdueActionCount: Int
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrKarkunNcrType {
  totalResults: Int
  data: [HrKarkunNcrType]
}

# Restricted NCRs are hidden from everyone without HR_KARKUNS_VIEW_RESTRICTED_CAPA.
extend type Query {
  pagedHrKarkunNcrs(
    statuses: [String]
    severity: String
    source: String
    dutyId: String
    personId: String
    overdueActions: Boolean
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_CAPA])
  hrKarkunNcrById(_id: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_CAPA])

  # Karkuns of Multan, to say who an NCR is about or who owns an action.
  pagedHrKarkunNcrKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
}

extend type Mutation {
  createHrKarkunNcr(
    title: String!
    raisedOn: String
    dutyId: String
    locationId: String
    personId: String
    source: String!
    severity: String!
    description: String!
    rootCause: String
    isRestricted: Boolean
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  updateHrKarkunNcr(
    _id: String!
    version: Int!
    title: String!
    raisedOn: String
    dutyId: String
    locationId: String
    personId: String
    source: String!
    severity: String!
    description: String!
    rootCause: String
    isRestricted: Boolean
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])

  addHrKarkunNcrAction(
    ncrId: String!
    description: String!
    ownerPersonId: String
    dueDate: String!
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  updateHrKarkunNcrAction(
    ncrId: String!
    actionId: String!
    description: String!
    ownerPersonId: String
    dueDate: String!
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  removeHrKarkunNcrAction(ncrId: String!, actionId: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  completeHrKarkunNcrAction(
    ncrId: String!
    actionId: String!
    completedOn: String
    remarks: String
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])

  startHrKarkunNcrInvestigation(_id: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  planHrKarkunNcrActions(_id: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  markHrKarkunNcrImplemented(_id: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  verifyHrKarkunNcr(
    _id: String!
    effective: Boolean!
    verifiedOn: String
    remarks: String
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  closeHrKarkunNcr(_id: String!): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
  cancelHrKarkunNcr(_id: String!, cancellationReason: String): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_CAPA])
}
`;
