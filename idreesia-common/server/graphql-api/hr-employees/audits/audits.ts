import gql from 'graphql-tag';

export default gql`
type AuditChecklistItemType {
  _id: String
  title: String
  guidance: String
  # Checked by the ERP: mandatory-competence-missing, competence-expired,
  # document-unacknowledged, induction-open or appraisal-overdue
  autoCheck: String
}

input AuditChecklistItemInput {
  _id: String
  title: String!
  guidance: String
  autoCheck: String
}

type AuditChecklistType {
  _id: String
  name: String
  items: [AuditChecklistItemType]
  isActive: Boolean

  # Audits planned from it; a used checklist can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type AuditFindingType {
  _id: String
  itemId: String
  title: String
  guidance: String
  autoCheck: String
  # conform, nonconform, observation or not-applicable
  result: String
  notes: String
  affectedPersonIds: [String]
  ncrId: String

  affectedPeople: [HrEmployeeType]
  ncr: NcrType
}

type HrAuditType {
  _id: String
  auditNo: String
  title: String
  checklistId: String
  checklistName: String
  auditDate: String
  auditorPersonId: String
  # Empty: every job.
  jobIds: [String]
  # planned, in-progress, completed or cancelled
  status: String
  findings: [AuditFindingType]
  startedAt: String
  startedBy: String
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  auditor: HrEmployeeType
  jobs: [JobType]
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrAuditType {
  totalResults: Int
  data: [HrAuditType]
}

extend type Query {
  allAuditChecklists: [AuditChecklistType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])
  pagedHrAudits(
    statuses: [String]
    checklistId: String
    pageIndex: String
    pageSize: String
  ): PagedHrAuditType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS])
  hrAuditById(_id: String!): HrAuditType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS])

  # Karkuns of Multan, to pick the auditor.
  pagedHrAuditors(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}

extend type Mutation {
  createAuditChecklist(name: String!, items: [AuditChecklistItemInput]!, isActive: Boolean!): AuditChecklistType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  updateAuditChecklist(
    _id: String!
    name: String!
    items: [AuditChecklistItemInput]!
    isActive: Boolean!
  ): AuditChecklistType
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])
  removeAuditChecklist(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_EMPLOYEES_SETUP_DATA])

  createHrAudit(
    checklistId: String!
    title: String!
    auditDate: String!
    auditorPersonId: String
    jobIds: [String]
  ): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  updateHrAudit(
    _id: String!
    version: Int!
    title: String!
    auditDate: String!
    auditorPersonId: String
    jobIds: [String]
  ): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  startHrAudit(_id: String!): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  recordAuditFinding(auditId: String!, findingId: String!, result: String, notes: String): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  runAuditAutoChecks(_id: String!): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Returns the new NCR.
  raiseNcrFromAuditFinding(
    auditId: String!
    findingId: String!
    severity: String!
    description: String
  ): NcrType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  completeHrAudit(_id: String!): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  cancelHrAudit(_id: String!, cancellationReason: String): HrAuditType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}
`;
