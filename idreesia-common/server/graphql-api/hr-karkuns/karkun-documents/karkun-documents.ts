import gql from 'graphql-tag';

export default gql`
type HrKarkunDocumentRevisionType {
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
  document: HrKarkunDocumentType

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# Who a karkun document applies to: a duty's karkuns, a team or one karkun.
type HrKarkunDocumentAssignmentType {
  _id: String
  documentId: String
  # duty, team or person
  targetType: String
  targetId: String
  # The duty's or team's name, or the karkun's.
  targetName: String

  duty: DutyType
  team: TeamType
  person: PersonType
}

type HrKarkunDocumentType {
  _id: String
  documentNo: String
  title: String
  # policy, sop, code-of-conduct, duty-briefing, form or other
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

  owner: PersonType
  currentRevision: HrKarkunDocumentRevisionType
  # The review date has passed.
  isReviewDue: Boolean
  # Every revision, newest first.
  revisions: [HrKarkunDocumentRevisionType]
  # Duties first, then teams, then karkuns.
  assignments: [HrKarkunDocumentAssignmentType]
  # Karkuns it applies to, and how many acknowledged the current revision.
  audienceCount: Int
  acknowledgedCount: Int

  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

type PagedHrKarkunDocumentType {
  totalResults: Int
  data: [HrKarkunDocumentType]
}

type HrKarkunDocumentAcknowledgementType {
  _id: String
  documentId: String
  revisionId: String
  personId: String
  acknowledgedAt: String
  # hr-recorded or self
  method: String
  recordedBy: String
}

# A karkun a document applies to, and their acknowledgement of the current revision.
type HrKarkunDocumentAudienceType {
  personId: String
  person: PersonType
  acknowledgement: HrKarkunDocumentAcknowledgementType
}

type PersonHrKarkunDocumentType {
  documentId: String
  document: HrKarkunDocumentType
  acknowledgement: HrKarkunDocumentAcknowledgementType
}

extend type Query {
  pagedHrKarkunDocuments(
    text: String
    category: String
    status: String
    reviewDue: Boolean
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  # Active documents, to pick from (induction templates).
  allHrKarkunDocuments: [HrKarkunDocumentType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_VIEW_KARKUNS_SETUP_DATA, HR_MANAGE_KARKUNS_SETUP_DATA])
  hrKarkunDocumentById(_id: String!): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  hrKarkunDocumentRevisionById(_id: String!): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  hrKarkunDocumentAcknowledgementStatus(documentId: String!): [HrKarkunDocumentAudienceType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  # The documents that apply to a karkun, with their acknowledgements.
  hrKarkunDocumentsByPersonId(personId: String!): [PersonHrKarkunDocumentType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])

  # Duties (not mehfil duties) and teams, to assign a document to.
  allHrKarkunDocumentDuties: [DutyType]
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  allHrKarkunDocumentTeams: [TeamType]
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Karkuns of Multan, to assign a document to.
  pagedHrKarkunDocumentKarkuns(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Karkuns of Multan, to pick a document's owner.
  pagedHrKarkunDocumentOwners(
    name: String
    cnicNumber: String
    phoneNumber: String
    pageIndex: String
    pageSize: String
  ): PagedPickerPersonType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}

extend type Mutation {
  createHrKarkunDocument(
    documentNo: String!
    title: String!
    category: String!
    description: String
    ownerPersonId: String
    reviewIntervalMonths: Int!
  ): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  updateHrKarkunDocument(
    _id: String!
    version: Int!
    documentNo: String!
    title: String!
    category: String!
    description: String
    ownerPersonId: String
    reviewIntervalMonths: Int!
  ): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  markHrKarkunDocumentObsolete(_id: String!): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  reactivateHrKarkunDocument(_id: String!): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Reviewed and still right: the next review is one interval later.
  recordHrKarkunDocumentReview(_id: String!, reviewedOn: String, remarks: String): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])

  createHrKarkunDocumentRevision(documentId: String!, changeSummary: String): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  updateHrKarkunDocumentRevision(_id: String!, changeSummary: String): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # A draft's Markdown text in both languages; empty clears that language.
  saveHrKarkunDocumentRevisionContent(
    _id: String!
    version: Int!
    englishContent: String
    urduContent: String
    inSync: Boolean
  ): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  submitHrKarkunDocumentRevision(_id: String!, changeSummary: String): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  withdrawHrKarkunDocumentRevision(_id: String!): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  returnHrKarkunDocumentRevision(_id: String!, returnReason: String!): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_APPROVE_DOCUMENTS])
  approveHrKarkunDocumentRevision(_id: String!, effectiveDate: String): HrKarkunDocumentRevisionType
    @checkPermissions(permissions: [HR_KARKUNS_APPROVE_DOCUMENTS])

  # Replaces the whole set.
  setHrKarkunDocumentAssignments(
    documentId: String!
    dutyIds: [String]!
    teamIds: [String]!
    personIds: [String]!
  ): HrKarkunDocumentType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Returns how many acknowledgements were recorded.
  recordHrKarkunDocumentAcknowledgements(
    documentId: String!
    personIds: [String]!
    acknowledgedOn: String
  ): Int
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  removeHrKarkunDocumentAcknowledgement(_id: String!): Int
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}
`;
