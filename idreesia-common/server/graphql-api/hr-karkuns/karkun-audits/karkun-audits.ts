import gql from 'graphql-tag';

export default gql`
type HrKarkunAuditChecklistItemType {
  _id: String
  title: String
  guidance: String
  # Checked by the ERP: missing-mandatory-competence, expired-competence,
  # document-not-acknowledged, induction-overdue, shift-without-coordinator
  # or shift-not-covered
  autoCheck: String
}

input HrKarkunAuditChecklistItemInput {
  _id: String
  title: String!
  guidance: String
  autoCheck: String
}

type HrKarkunAuditChecklistType {
  _id: String
  name: String
  items: [HrKarkunAuditChecklistItemType]
  isActive: Boolean

  # Audits planned from it; a used checklist can't be deleted.
  usedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type HrKarkunAuditFindingType {
  _id: String
  itemId: String
  title: String
  guidance: String
  autoCheck: String
  # conform, nonconform, observation or not-applicable
  result: String
  notes: String
  # Who an automatic check found (empty for the shift checks: see notes).
  affectedPersonIds: [String]
  ncrId: String

  affectedPeople: [PersonType]
  # Null when the NCR is restricted and the user can't see it.
  ncr: HrKarkunNcrType
}

type HrKarkunAuditType {
  _id: String
  auditNo: String
  title: String
  checklistId: String
  checklistName: String
  auditDate: String
  auditorPersonId: String
  # Empty: every non-mehfil duty.
  dutyIds: [String]
  # planned, in-progress, completed or cancelled
  status: String
  findings: [HrKarkunAuditFindingType]
  startedAt: String
  startedBy: String
  completedAt: String
  completedBy: String
  cancelledAt: String
  cancelledBy: String
  cancellationReason: String
  version: Int

  auditor: PersonType
  duties: [DutyType]
  fileCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrKarkunAuditType {
  totalResults: Int
  data: [HrKarkunAuditType]
}

extend type Query {
  allHrKarkunAuditChecklists: [HrKarkunAuditChecklistType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_VIEW_KARKUNS_SETUP_DATA, HR_MANAGE_KARKUNS_SETUP_DATA])
  pagedHrKarkunAudits(
    statuses: [String]
    checklistId: String
    # Audits covering this duty, and those covering every duty.
    dutyId: String
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS])
  hrKarkunAuditById(_id: String!): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS])

  # Karkuns of Multan, to pick the auditor.
  pagedHrKarkunAuditors(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}

extend type Mutation {
  createHrKarkunAuditChecklist(
    name: String!
    items: [HrKarkunAuditChecklistItemInput]!
    isActive: Boolean!
  ): HrKarkunAuditChecklistType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  updateHrKarkunAuditChecklist(
    _id: String!
    name: String!
    items: [HrKarkunAuditChecklistItemInput]!
    isActive: Boolean!
  ): HrKarkunAuditChecklistType
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])
  removeHrKarkunAuditChecklist(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_KARKUNS_SETUP_DATA])

  createHrKarkunAudit(
    checklistId: String!
    title: String!
    auditDate: String!
    auditorPersonId: String
    dutyIds: [String]
  ): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  updateHrKarkunAudit(
    _id: String!
    version: Int!
    title: String!
    auditDate: String!
    auditorPersonId: String
    dutyIds: [String]
  ): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  startHrKarkunAudit(_id: String!): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  recordHrKarkunAuditFinding(
    auditId: String!
    findingId: String!
    result: String
    notes: String
  ): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  runHrKarkunAuditAutoChecks(_id: String!): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Returns the new NCR.
  raiseHrKarkunNcrFromAuditFinding(
    auditId: String!
    findingId: String!
    severity: String!
    description: String
  ): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  completeHrKarkunAudit(_id: String!): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  cancelHrKarkunAudit(_id: String!, cancellationReason: String): HrKarkunAuditType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}
`;
