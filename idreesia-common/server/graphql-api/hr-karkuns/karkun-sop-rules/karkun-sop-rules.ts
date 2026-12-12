import gql from 'graphql-tag';

// HR - Karkuns SOP compliance rules. Copied from HR - Employees
// (graphql-api/hr-employees/sop-rules), never shared.
export default gql`
type HrKarkunSopRuleParamsType {
  dutyIds: [String]
  documentId: String
  courseId: String
  months: Int
  days: Int
  severity: String
}

input HrKarkunSopRuleParamsInput {
  dutyIds: [String]
  documentId: String
  courseId: String
  months: Int
  days: Int
  severity: String
}

input HrKarkunSopRuleInput {
  title: String!
  clause: String
  description: String
  kind: String!
  checkType: String
  params: HrKarkunSopRuleParamsInput
  collection: String
  pipeline: String
}

type HrKarkunSopRuleType {
  _id: String
  documentId: String
  document: HrKarkunDocumentType
  revisionId: String
  # The SOP has a newer approved revision than the one the rule was checked against.
  needsReview: Boolean
  title: String
  clause: String
  description: String
  kind: String
  checkType: String
  params: HrKarkunSopRuleParamsType
  collection: String
  pipeline: String
  status: String
  fromAi: Boolean
  approvedAt: String
  approvedBy: String
  retiredAt: String
  retiredBy: String
  lastRunAt: String
  lastFindingCount: Int
  lastError: String
  openFindingCount: Int
  version: Int
  createdAt: String
  createdBy: String
  updatedAt: String
  updatedBy: String
}

# A rule the AI proposed; nothing is saved until it is added.
type HrKarkunSopRuleProposalType {
  title: String
  clause: String
  description: String
  kind: String
  checkType: String
  params: HrKarkunSopRuleParamsType
  collection: String
  pipeline: String
  # Why it can't be added as it is.
  error: String
  # How many it finds today, when it could be tried.
  testCount: Int
}

type HrKarkunSopRuleExtractionType {
  proposals: [HrKarkunSopRuleProposalType]
  warning: String
}

type HrKarkunSopRuleTestType {
  count: Int
  sample: [String]
}

type HrKarkunSopRuleCheckRunType {
  rules: Int
  findings: Int
  failed: Int
}

type HrKarkunSopFindingType {
  _id: String
  ruleId: String
  ruleTitle: String
  documentId: String
  document: HrKarkunDocumentType
  refType: String
  refId: String
  label: String
  details: String
  status: String
  firstFoundAt: String
  lastFoundAt: String
  dismissedAt: String
  dismissedBy: String
  dismissReason: String
  ncrId: String
  ncr: HrKarkunNcrType
  createdAt: String
  updatedAt: String
}

type PagedHrKarkunSopFindingType {
  totalResults: Int
  data: [HrKarkunSopFindingType]
}

extend type Query {
  # Rules of one document (or of all), without retired ones unless that status is asked for.
  hrKarkunSopRules(documentId: String, status: String): [HrKarkunSopRuleType]
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  hrKarkunSopRuleById(_id: String!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
  pagedHrKarkunSopFindings(
    documentId: String
    ruleId: String
    status: String
    pageIndex: String
    pageSize: String
  ): PagedHrKarkunSopFindingType
    @checkPermissions(permissions: [HR_KARKUNS_VIEW_QMS, HR_KARKUNS_MANAGE_QMS, HR_KARKUNS_APPROVE_DOCUMENTS])
}

extend type Mutation {
  # The AI proposes rules from the document's approved text. Saves nothing.
  extractHrKarkunSopRules(documentId: String!): HrKarkunSopRuleExtractionType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Adds rules to an SOP as drafts.
  createHrKarkunSopRules(documentId: String!, rules: [HrKarkunSopRuleInput!]!, fromAi: Boolean): [HrKarkunSopRuleType]
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # An approved rule goes back to draft.
  updateHrKarkunSopRule(_id: String!, version: Int!, values: HrKarkunSopRuleInput!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Tries a rule without saving it.
  testHrKarkunSopRule(documentId: String!, values: HrKarkunSopRuleInput!): HrKarkunSopRuleTestType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  approveHrKarkunSopRule(_id: String!, version: Int!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_APPROVE_DOCUMENTS])
  retireHrKarkunSopRule(_id: String!, version: Int!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  restoreHrKarkunSopRule(_id: String!, version: Int!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  deleteHrKarkunSopRule(_id: String!): Boolean
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  markHrKarkunSopRuleReviewed(_id: String!, version: Int!): HrKarkunSopRuleType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Checks the approved rules (or one) now, as the nightly job does.
  checkHrKarkunSopRules(ruleId: String): HrKarkunSopRuleCheckRunType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  dismissHrKarkunSopFinding(_id: String!, reason: String): HrKarkunSopFindingType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  reopenHrKarkunSopFinding(_id: String!): HrKarkunSopFindingType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
  # Returns the new NCR.
  raiseKarkunNcrFromSopFinding(_id: String!, severity: String!, description: String): HrKarkunNcrType
    @checkPermissions(permissions: [HR_KARKUNS_MANAGE_QMS])
}
`;
