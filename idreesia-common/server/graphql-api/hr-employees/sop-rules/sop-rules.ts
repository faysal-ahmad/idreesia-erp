import gql from 'graphql-tag';

export default gql`
type HrSopRuleParamsType {
  jobIds: [String]
  documentId: String
  courseId: String
  months: Int
  days: Int
  withinDays: Int
  severity: String
}

input HrSopRuleParamsInput {
  jobIds: [String]
  documentId: String
  courseId: String
  months: Int
  days: Int
  withinDays: Int
  severity: String
}

input HrSopRuleInput {
  title: String!
  clause: String
  description: String
  kind: String!
  checkType: String
  params: HrSopRuleParamsInput
  collection: String
  pipeline: String
}

type HrSopRuleType {
  _id: String
  documentId: String
  document: HrDocumentType
  revisionId: String
  # The SOP has a newer approved revision than the one the rule was checked against.
  needsReview: Boolean
  title: String
  clause: String
  description: String
  kind: String
  checkType: String
  params: HrSopRuleParamsType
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
type HrSopRuleProposalType {
  title: String
  clause: String
  description: String
  kind: String
  checkType: String
  params: HrSopRuleParamsType
  collection: String
  pipeline: String
  # Why it can't be added as it is.
  error: String
  # How many it finds today, when it could be tried.
  testCount: Int
}

type HrSopRuleExtractionType {
  proposals: [HrSopRuleProposalType]
  warning: String
}

type HrSopRuleTestType {
  count: Int
  sample: [String]
}

type HrSopRuleCheckRunType {
  rules: Int
  findings: Int
  failed: Int
}

type HrSopFindingType {
  _id: String
  ruleId: String
  ruleTitle: String
  documentId: String
  document: HrDocumentType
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
  ncr: NcrType
  createdAt: String
  updatedAt: String
}

type PagedHrSopFindingType {
  totalResults: Int
  data: [HrSopFindingType]
}

extend type Query {
  # Rules of one document (or of all), without retired ones unless that status is asked for.
  hrSopRules(documentId: String, status: String): [HrSopRuleType]
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  hrSopRuleById(_id: String!): HrSopRuleType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
  pagedHrSopFindings(
    documentId: String
    ruleId: String
    status: String
    pageIndex: String
    pageSize: String
  ): PagedHrSopFindingType
    @checkPermissions(permissions: [HR_VIEW_QMS, HR_MANAGE_QMS, HR_APPROVE_DOCUMENTS])
}

extend type Mutation {
  # The AI proposes rules from the document's approved text. Saves nothing.
  extractHrSopRules(documentId: String!): HrSopRuleExtractionType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Adds rules to an SOP as drafts.
  createHrSopRules(documentId: String!, rules: [HrSopRuleInput!]!, fromAi: Boolean): [HrSopRuleType]
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # An approved rule goes back to draft.
  updateHrSopRule(_id: String!, version: Int!, values: HrSopRuleInput!): HrSopRuleType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Tries a rule without saving it.
  testHrSopRule(documentId: String!, values: HrSopRuleInput!): HrSopRuleTestType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  approveHrSopRule(_id: String!, version: Int!): HrSopRuleType
    @checkPermissions(permissions: [HR_APPROVE_DOCUMENTS])
  retireHrSopRule(_id: String!, version: Int!): HrSopRuleType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  restoreHrSopRule(_id: String!, version: Int!): HrSopRuleType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  deleteHrSopRule(_id: String!): Boolean
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  markHrSopRuleReviewed(_id: String!, version: Int!): HrSopRuleType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Checks the approved rules (or one) now, as the nightly job does.
  checkHrSopRules(ruleId: String): HrSopRuleCheckRunType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  dismissHrSopFinding(_id: String!, reason: String): HrSopFindingType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  reopenHrSopFinding(_id: String!): HrSopFindingType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
  # Returns the new NCR.
  raiseNcrFromSopFinding(_id: String!, severity: String!, description: String): NcrType
    @checkPermissions(permissions: [HR_MANAGE_QMS])
}
`;
