/*
 * The Security quality records besides incidents: the risk register,
 * booth and area inspections, and drills. Problems found by an inspection or
 * a drill are raised as incidents of the procedure breach category.
 */

// ---------------------------------------------------------------------------
// Risk register
// ---------------------------------------------------------------------------

/** Likelihood and impact are each rated 1 (lowest) to 5 (highest). */
export const SECURITY_RISK_RATINGS = [1, 2, 3, 4, 5] as const;

export const SecurityRiskLikelihoodNames: Record<number, string> = {
  1: '1 - Rare',
  2: '2 - Unlikely',
  3: '3 - Possible',
  4: '4 - Likely',
  5: '5 - Almost certain',
};

export const SecurityRiskImpactNames: Record<number, string> = {
  1: '1 - Negligible',
  2: '2 - Minor',
  3: '3 - Moderate',
  4: '4 - Major',
  5: '5 - Severe',
};

/** A score (likelihood × impact, 1 to 25) falls in one of these levels. */
export const SecurityRiskLevel = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
} as const;
export type SecurityRiskLevelValue = (typeof SecurityRiskLevel)[keyof typeof SecurityRiskLevel];
export const SECURITY_RISK_LEVELS = Object.values(SecurityRiskLevel);
export const SecurityRiskLevelNames: Record<SecurityRiskLevelValue, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};
export const SecurityRiskLevelColors: Record<SecurityRiskLevelValue, string> = {
  low: 'green',
  medium: 'gold',
  high: 'orange',
  critical: 'red',
};

/** The level of a likelihood × impact score: up to 4 low, 9 medium, 16 high, above critical. */
export function securityRiskLevelOf(score: number): SecurityRiskLevelValue {
  if (score <= 4) return SecurityRiskLevel.LOW;
  if (score <= 9) return SecurityRiskLevel.MEDIUM;
  if (score <= 16) return SecurityRiskLevel.HIGH;
  return SecurityRiskLevel.CRITICAL;
}

/** The lowest score of each level, for filtering. */
export const SecurityRiskLevelRanges: Record<SecurityRiskLevelValue, [number, number]> = {
  low: [1, 4],
  medium: [5, 9],
  high: [10, 16],
  critical: [17, 25],
};

/** A risk stays active, and is reviewed now and then, until it is closed. */
export const SecurityRiskStatus = {
  ACTIVE: 'active',
  CLOSED: 'closed',
} as const;
export type SecurityRiskStatusValue = (typeof SecurityRiskStatus)[keyof typeof SecurityRiskStatus];
export const SECURITY_RISK_STATUSES = Object.values(SecurityRiskStatus);
export const SecurityRiskStatusNames: Record<SecurityRiskStatusValue, string> = {
  active: 'Active',
  closed: 'Closed',
};
export const SecurityRiskStatusColors: Record<SecurityRiskStatusValue, string> = {
  active: 'blue',
  closed: 'default',
};

// ---------------------------------------------------------------------------
// Inspections
// ---------------------------------------------------------------------------

/** planned → in-progress → completed; planned or in-progress can be cancelled. */
export const SecurityInspectionStatus = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type SecurityInspectionStatusValue =
  (typeof SecurityInspectionStatus)[keyof typeof SecurityInspectionStatus];
export const SECURITY_INSPECTION_STATUSES = Object.values(SecurityInspectionStatus);
export const SecurityInspectionStatusNames: Record<SecurityInspectionStatusValue, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const SecurityInspectionStatusColors: Record<SecurityInspectionStatusValue, string> = {
  planned: 'blue',
  'in-progress': 'purple',
  completed: 'green',
  cancelled: 'default',
};

export const SecurityInspectionResult = {
  PASS: 'pass',
  FAIL: 'fail',
  NOT_APPLICABLE: 'not-applicable',
} as const;
export type SecurityInspectionResultValue =
  (typeof SecurityInspectionResult)[keyof typeof SecurityInspectionResult];
export const SECURITY_INSPECTION_RESULTS = Object.values(SecurityInspectionResult);
export const SecurityInspectionResultNames: Record<SecurityInspectionResultValue, string> = {
  pass: 'Pass',
  fail: 'Fail',
  'not-applicable': 'Not applicable',
};
export const SecurityInspectionResultColors: Record<SecurityInspectionResultValue, string> = {
  pass: 'green',
  fail: 'red',
  'not-applicable': 'default',
};

// ---------------------------------------------------------------------------
// Drills
// ---------------------------------------------------------------------------

export const SecurityDrillType = {
  EVACUATION: 'evacuation',
  FIRE: 'fire',
  LOCKDOWN: 'lockdown',
  MEDICAL: 'medical',
  OTHER: 'other',
} as const;
export type SecurityDrillTypeValue = (typeof SecurityDrillType)[keyof typeof SecurityDrillType];
export const SECURITY_DRILL_TYPES = Object.values(SecurityDrillType);
export const SecurityDrillTypeNames: Record<SecurityDrillTypeValue, string> = {
  evacuation: 'Evacuation',
  fire: 'Fire',
  lockdown: 'Lockdown',
  medical: 'Medical emergency',
  other: 'Other',
};

export const SecurityDrillOutcome = {
  SATISFACTORY: 'satisfactory',
  NEEDS_IMPROVEMENT: 'needs-improvement',
  FAILED: 'failed',
} as const;
export type SecurityDrillOutcomeValue =
  (typeof SecurityDrillOutcome)[keyof typeof SecurityDrillOutcome];
export const SECURITY_DRILL_OUTCOMES = Object.values(SecurityDrillOutcome);
export const SecurityDrillOutcomeNames: Record<SecurityDrillOutcomeValue, string> = {
  satisfactory: 'Satisfactory',
  'needs-improvement': 'Needs improvement',
  failed: 'Failed',
};
export const SecurityDrillOutcomeColors: Record<SecurityDrillOutcomeValue, string> = {
  satisfactory: 'green',
  'needs-improvement': 'orange',
  failed: 'red',
};
