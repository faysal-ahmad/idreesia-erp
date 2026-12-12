// SOP compliance rules (HR - Karkuns): checkable rules taken from an approved
// karkun SOP, approved by a person, and checked every night with no AI. Copied
// from the HR - Employees rules (sop-rules.ts), never shared.

export const KarkunSopRuleStatus = {
  DRAFT: 'draft',
  APPROVED: 'approved',
  RETIRED: 'retired',
} as const;
export type KarkunSopRuleStatusValue = (typeof KarkunSopRuleStatus)[keyof typeof KarkunSopRuleStatus];
export const KARKUN_SOP_RULE_STATUSES = Object.values(KarkunSopRuleStatus);
export const KarkunSopRuleStatusNames: Record<KarkunSopRuleStatusValue, string> = {
  draft: 'Draft',
  approved: 'Approved',
  retired: 'Retired',
};

/** How a rule is checked: a check from the catalogue, or a query whose rows are the findings. */
export const KarkunSopRuleKind = {
  CHECK: 'check',
  QUERY: 'query',
} as const;
export type KarkunSopRuleKindValue = (typeof KarkunSopRuleKind)[keyof typeof KarkunSopRuleKind];
export const KARKUN_SOP_RULE_KINDS = Object.values(KarkunSopRuleKind);
export const KarkunSopRuleKindNames: Record<KarkunSopRuleKindValue, string> = {
  check: 'Standard check',
  query: 'Data query',
};

/** The catalogue of standard checks. */
export const KarkunSopCheckType = {
  MISSING_COMPETENCES: 'missing-competences',
  EXPIRED_COMPETENCES: 'expired-competences',
  UNACKNOWLEDGED_DOCUMENT: 'unacknowledged-document',
  OVERDUE_INDUCTIONS: 'overdue-inductions',
  TRAINING_REFRESHER: 'training-refresher',
  NCR_CLOSURE_TIME: 'ncr-closure-time',
} as const;
export type KarkunSopCheckTypeValue = (typeof KarkunSopCheckType)[keyof typeof KarkunSopCheckType];
export const KARKUN_SOP_CHECK_TYPES = Object.values(KarkunSopCheckType);
export const KarkunSopCheckTypeNames: Record<KarkunSopCheckTypeValue, string> = {
  'missing-competences': 'Mandatory competence missing',
  'expired-competences': 'Required competence expired',
  'unacknowledged-document': 'Document not acknowledged',
  'overdue-inductions': 'Induction overdue',
  'training-refresher': 'Training refresher overdue',
  'ncr-closure-time': 'NCR open too long',
};

/** The parameters each standard check takes (all others are ignored). */
export const KarkunSopCheckParams: Record<KarkunSopCheckTypeValue, string[]> = {
  'missing-competences': ['dutyIds'],
  'expired-competences': ['dutyIds'],
  'unacknowledged-document': ['documentId', 'dutyIds'],
  'overdue-inductions': ['dutyIds'],
  'training-refresher': ['courseId', 'months', 'dutyIds'],
  'ncr-closure-time': ['days', 'severity'],
};

export const KarkunSopFindingStatus = {
  OPEN: 'open',
  DISMISSED: 'dismissed',
} as const;
export type KarkunSopFindingStatusValue = (typeof KarkunSopFindingStatus)[keyof typeof KarkunSopFindingStatus];
export const KARKUN_SOP_FINDING_STATUSES = Object.values(KarkunSopFindingStatus);
export const KarkunSopFindingStatusNames: Record<KarkunSopFindingStatusValue, string> = {
  open: 'Open',
  dismissed: 'Dismissed',
};

/** What a finding is about, for linking to it. */
export const KarkunSopFindingRefType = {
  PERSON: 'person',
  NCR: 'ncr',
  OTHER: 'other',
} as const;
export type KarkunSopFindingRefTypeValue = (typeof KarkunSopFindingRefType)[keyof typeof KarkunSopFindingRefType];

/** Most findings kept for one rule each time it is checked. */
export const MAX_KARKUN_SOP_FINDINGS_PER_RULE = 1000;
/** Most rules the AI proposes from one document. */
export const MAX_KARKUN_SOP_RULE_PROPOSALS = 10;
