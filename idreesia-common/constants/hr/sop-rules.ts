// SOP compliance rules (HR - Employees): checkable rules taken from an
// approved SOP, approved by a person, and checked every night with no AI.

export const SopRuleStatus = {
  DRAFT: 'draft',
  APPROVED: 'approved',
  RETIRED: 'retired',
} as const;
export type SopRuleStatusValue = (typeof SopRuleStatus)[keyof typeof SopRuleStatus];
export const SOP_RULE_STATUSES = Object.values(SopRuleStatus);
export const SopRuleStatusNames: Record<SopRuleStatusValue, string> = {
  draft: 'Draft',
  approved: 'Approved',
  retired: 'Retired',
};

/** How a rule is checked: a check from the catalogue, or a query whose rows are the findings. */
export const SopRuleKind = {
  CHECK: 'check',
  QUERY: 'query',
} as const;
export type SopRuleKindValue = (typeof SopRuleKind)[keyof typeof SopRuleKind];
export const SOP_RULE_KINDS = Object.values(SopRuleKind);
export const SopRuleKindNames: Record<SopRuleKindValue, string> = {
  check: 'Standard check',
  query: 'Data query',
};

/** The catalogue of standard checks. */
export const SopCheckType = {
  MISSING_COMPETENCES: 'missing-competences',
  EXPIRED_COMPETENCES: 'expired-competences',
  UNACKNOWLEDGED_DOCUMENT: 'unacknowledged-document',
  OVERDUE_INDUCTIONS: 'overdue-inductions',
  PROBATION_WITHOUT_APPRAISAL: 'probation-without-appraisal',
  TRAINING_REFRESHER: 'training-refresher',
  NCR_CLOSURE_TIME: 'ncr-closure-time',
} as const;
export type SopCheckTypeValue = (typeof SopCheckType)[keyof typeof SopCheckType];
export const SOP_CHECK_TYPES = Object.values(SopCheckType);
export const SopCheckTypeNames: Record<SopCheckTypeValue, string> = {
  'missing-competences': 'Mandatory competence missing',
  'expired-competences': 'Required competence expired',
  'unacknowledged-document': 'Document not acknowledged',
  'overdue-inductions': 'Induction overdue',
  'probation-without-appraisal': 'Probation without appraisal',
  'training-refresher': 'Training refresher overdue',
  'ncr-closure-time': 'NCR open too long',
};

/** The parameters each standard check takes (all others are ignored). */
export const SopCheckParams: Record<SopCheckTypeValue, string[]> = {
  'missing-competences': ['jobIds'],
  'expired-competences': ['jobIds'],
  'unacknowledged-document': ['documentId', 'jobIds'],
  'overdue-inductions': ['jobIds'],
  'probation-without-appraisal': ['withinDays', 'jobIds'],
  'training-refresher': ['courseId', 'months', 'jobIds'],
  'ncr-closure-time': ['days', 'severity'],
};

export const SopFindingStatus = {
  OPEN: 'open',
  DISMISSED: 'dismissed',
} as const;
export type SopFindingStatusValue = (typeof SopFindingStatus)[keyof typeof SopFindingStatus];
export const SOP_FINDING_STATUSES = Object.values(SopFindingStatus);
export const SopFindingStatusNames: Record<SopFindingStatusValue, string> = {
  open: 'Open',
  dismissed: 'Dismissed',
};

/** What a finding is about, for linking to it. */
export const SopFindingRefType = {
  PERSON: 'person',
  NCR: 'ncr',
  OTHER: 'other',
} as const;
export type SopFindingRefTypeValue = (typeof SopFindingRefType)[keyof typeof SopFindingRefType];

/** Most findings kept for one rule each time it is checked. */
export const MAX_SOP_FINDINGS_PER_RULE = 1000;
/** Most rules the AI proposes from one document. */
export const MAX_SOP_RULE_PROPOSALS = 10;
