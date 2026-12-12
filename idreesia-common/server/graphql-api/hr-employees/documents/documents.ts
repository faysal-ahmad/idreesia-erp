import gql from 'graphql-tag';

export default gql`
type HrDocumentRevisionType {
  _id: String
  documentId: String
  revisionNo: Int
  changeSummary: String
  # The document text in English, in Markdown (required to submit).
  englishContent: String
  # The document text in Urdu, in Markdown (optional).
  urduContent: String
  # When each language's text last changed.
  englishUpdatedAt: String
  urduUpdatedAt: String
  # draft, submitted, approved, superseded or withdrawn
  status: String
  submittedAt: String
  submittedBy: String
  returnedAt: String
  returnedBy: String
  returnReason: String
  approvedAt: String
  approvedBy: String
  effectiveDate: String
  supersededAt: String
  withdrawnAt: String
  withdrawnBy: String
  version: Int

  # It has English text.
  hasContent: Boolean
  # It has Urdu text.
  hasUrduContent: Boolean
  document: HrDocumentType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type HrDocumentType {
  _id: String
  documentNo: String
  title: String
  category: String
  description: String
  ownerPersonId: String
  reviewIntervalMonths: Int
  currentRevisionId: String
  effectiveDate: String
  reviewDueDate: String
  lastReviewedAt: String
  lastReviewedBy: String
  # active or obsolete
  status: String
  version: Int

  owner: HrEmployeeType
  currentRevision: HrDocumentRevisionType
  # The review date has passed.
  isReviewDue: Boolean
  # Every revision, newest first.
  revisions: [HrDocumentRevisionType]
  assignedJobs: [JobType]
  assignedPeople: [HrEmployeeType]
  # Current employees it applies to, and how many acknowledged the current revision.
  audienceCount: Int
  acknowledgedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrDocumentType {
  totalResults: Int
  data: [HrDocumentType]
}

type PagedHrDocumentRevisionType {
  totalResults: Int
  data: [HrDocumentRevisionType]
}

# How many revisions of one document category wait for approval.
type HrDocumentPendingCountType {
  category: String
  count: Int
}

type HrDocumentAcknowledgementType {
  _id: String
  documentId: String
  revisionId: String
  personId: String
  acknowledgedAt: String
  # hr-recorded or self
  method: String
  recordedBy: String
}

# Someone a document applies to, and their acknowledgement of the current revision.
type HrDocumentAudienceType {
  personId: String
  person: HrEmployeeType
  acknowledgement: HrDocumentAcknowledgementType
}

type PersonHrDocumentType {
  documentId: String
  document: HrDocumentType
  acknowledgement: HrDocumentAcknowledgementType
}

extend type Query {
  pagedHrDocuments(
    text: String
    category: String
    status: String
    reviewDue: Boolean
    pageIndex: String
    pageSize: String
  ): PagedHrDocumentType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  # Active documents, to pick from (induction templates).
  allHrDocuments: [HrDocumentType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_VIEW_EMPLOYEES_SETUP_DATA, HR_MANAGE_EMPLOYEES_SETUP_DATA])
  hrDocumentById(_id: String!): HrDocumentType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  hrDocumentRevisionById(_id: String!): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  # Revisions waiting for approval, oldest first; category narrows them to one.
  pagedPendingHrDocumentRevisions(
    category: String
    pageIndex: String
    pageSize: String
  ): PagedHrDocumentRevisionType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  # Per document category, how many revisions wait for approval.
  hrDocumentRevisionsPendingCounts: [HrDocumentPendingCountType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  hrDocumentAcknowledgementStatus(documentId: String!): [HrDocumentAudienceType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  # The documents that apply to an employee, with their acknowledgements.
  hrDocumentsByPersonId(personId: String!): [PersonHrDocumentType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])

  # Current employees, to assign a document to.
  pagedHrDocumentEmployees(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Karkuns of Multan, to pick a document's owner.
  pagedHrDocumentOwners(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}

extend type Mutation {
  createHrDocument(
    documentNo: String!
    title: String!
    category: String!
    description: String
    ownerPersonId: String
    reviewIntervalMonths: Int!
  ): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  updateHrDocument(
    _id: String!
    version: Int!
    documentNo: String!
    title: String!
    category: String!
    description: String
    ownerPersonId: String
    reviewIntervalMonths: Int!
  ): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  markHrDocumentObsolete(_id: String!): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  reactivateHrDocument(_id: String!): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Reviewed and still right: the next review is one interval later.
  recordHrDocumentReview(_id: String!, reviewedOn: String, remarks: String): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])

  createHrDocumentRevision(documentId: String!, changeSummary: String): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  updateHrDocumentRevision(_id: String!, changeSummary: String): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # A draft's Markdown text in both languages; empty clears that language.
  saveHrDocumentRevisionContent(
    _id: String!
    version: Int!
    englishContent: String
    urduContent: String
    inSync: Boolean
  ): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  submitHrDocumentRevision(_id: String!, changeSummary: String): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  withdrawHrDocumentRevision(_id: String!): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  returnHrDocumentRevision(_id: String!, returnReason: String!): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_APPROVE_DOCUMENTS])
  approveHrDocumentRevision(_id: String!, effectiveDate: String): HrDocumentRevisionType
    @checkPermissions(permissions: [HR_APPROVE_DOCUMENTS])

  setHrDocumentAssignments(
    documentId: String!
    jobIds: [String]!
    personIds: [String]!
  ): HrDocumentType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Returns how many acknowledgements were recorded.
  recordHrDocumentAcknowledgements(
    documentId: String!
    personIds: [String]!
    acknowledgedOn: String
  ): Int
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  removeHrDocumentAcknowledgement(_id: String!): Int
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}
`;
