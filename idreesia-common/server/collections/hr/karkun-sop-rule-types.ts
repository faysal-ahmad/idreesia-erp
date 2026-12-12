/* Document types of the karkun SOP compliance rules and their findings (HR - Karkuns). */

interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

/** Parameters of a standard check; each check uses some of them (KarkunSopCheckParams). */
export interface KarkunSopRuleParams {
  dutyIds?: string[] | null;
  documentId?: string | null;
  courseId?: string | null;
  months?: number | null;
  days?: number | null;
  severity?: string | null;
}

export interface KarkunSopRuleDocument extends Audited {
  _id: string;
  documentId: string;
  /** The approved revision the rule was taken from or last reviewed against. */
  revisionId: string;
  title: string;
  /** The SOP text the rule comes from. */
  clause?: string | null;
  description?: string | null;
  /** check | query */
  kind: string;
  checkType?: string | null;
  params?: KarkunSopRuleParams | null;
  /** For a query rule: the collection and the pipeline (JSON), whose rows are the findings. */
  collection?: string | null;
  pipeline?: string | null;
  /** draft | approved | retired */
  status: string;
  /** Proposed by the AI (then checked and saved by a person). */
  fromAi: boolean;
  approvedAt?: Date | null;
  approvedBy?: string | null;
  retiredAt?: Date | null;
  retiredBy?: string | null;
  lastRunAt?: Date | null;
  lastFindingCount?: number | null;
  lastError?: string | null;
  version: number;
}

export interface KarkunSopFindingDocument extends Audited {
  _id: string;
  ruleId: string;
  documentId: string;
  /** Identifies what was found within the rule, so a finding keeps its state between runs. */
  key: string;
  /** person | ncr | other */
  refType: string;
  refId?: string | null;
  label: string;
  details?: string | null;
  /** open | dismissed */
  status: string;
  firstFoundAt: Date;
  lastFoundAt: Date;
  dismissedAt?: Date | null;
  dismissedBy?: string | null;
  dismissReason?: string | null;
  ncrId?: string | null;
}
