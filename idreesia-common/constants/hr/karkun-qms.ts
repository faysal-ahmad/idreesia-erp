/*
 * Quality management (QMS) of HR - Karkuns: the competencies duties require,
 * the competence each karkun holds, training, and the files kept as
 * evidence. Kept apart from the HR - Employees QMS (constants/hr/qms.ts):
 * nothing here is shared with it.
 */

export const KarkunCompetencyCategory = {
  SKILL: 'skill',
  QUALIFICATION: 'qualification',
  CERTIFICATION: 'certification',
  TRAINING: 'training',
  BEHAVIOUR: 'behaviour',
} as const;
export type KarkunCompetencyCategoryValue =
  (typeof KarkunCompetencyCategory)[keyof typeof KarkunCompetencyCategory];
export const KARKUN_COMPETENCY_CATEGORIES = Object.values(KarkunCompetencyCategory);
export const KarkunCompetencyCategoryNames: Record<KarkunCompetencyCategoryValue, string> = {
  skill: 'Skill',
  qualification: 'Qualification',
  certification: 'Certification',
  training: 'Training',
  behaviour: 'Behaviour',
};

// How well a karkun holds a competency. A duty requires a level; a karkun
// meets it with a record at that level or above.
export const KARKUN_COMPETENCY_LEVELS = [1, 2, 3, 4] as const;
export const MIN_KARKUN_COMPETENCY_LEVEL = 1;
export const MAX_KARKUN_COMPETENCY_LEVEL = 4;
export const KarkunCompetencyLevelNames: Record<number, string> = {
  1: '1 - Basic',
  2: '2 - Working',
  3: '3 - Proficient',
  4: '4 - Expert',
};

export const KarkunCompetenceSource = {
  MANUAL: 'manual',
  TRAINING: 'training',
} as const;
export type KarkunCompetenceSourceValue =
  (typeof KarkunCompetenceSource)[keyof typeof KarkunCompetenceSource];
export const KARKUN_COMPETENCE_SOURCES = Object.values(KarkunCompetenceSource);
export const KarkunCompetenceSourceNames: Record<KarkunCompetenceSourceValue, string> = {
  manual: 'Recorded',
  training: 'Training',
};

/**
 * Where a karkun stands against one of their duties' requirements. Worked
 * out when asked for, never stored. "not-required" is a competency none of
 * the karkun's duties ask for (it shows in the skills matrix when another
 * duty does).
 */
export const KarkunCompetenceStatus = {
  MET: 'met',
  EXPIRING: 'expiring',
  BELOW_LEVEL: 'below-level',
  EXPIRED: 'expired',
  MISSING: 'missing',
  NOT_REQUIRED: 'not-required',
} as const;
export type KarkunCompetenceStatusValue =
  (typeof KarkunCompetenceStatus)[keyof typeof KarkunCompetenceStatus];
export const KarkunCompetenceStatusNames: Record<KarkunCompetenceStatusValue, string> = {
  met: 'Met',
  expiring: 'Expiring',
  'below-level': 'Below Level',
  expired: 'Expired',
  missing: 'Missing',
  'not-required': 'Not Required',
};
// antd Tag colours.
export const KarkunCompetenceStatusColors: Record<KarkunCompetenceStatusValue, string> = {
  met: 'green',
  expiring: 'gold',
  'below-level': 'orange',
  expired: 'red',
  missing: 'red',
  'not-required': 'default',
};

/**
 * The statuses of a mandatory requirement that the duty roster warns about.
 * They never stop a karkun being planned.
 */
export const KARKUN_ROSTER_WARNING_STATUSES: KarkunCompetenceStatusValue[] = [
  KarkunCompetenceStatus.MISSING,
  KarkunCompetenceStatus.BELOW_LEVEL,
  KarkunCompetenceStatus.EXPIRED,
];

export const KarkunTrainingDeliveryType = {
  INTERNAL: 'internal',
  EXTERNAL: 'external',
} as const;
export type KarkunTrainingDeliveryTypeValue =
  (typeof KarkunTrainingDeliveryType)[keyof typeof KarkunTrainingDeliveryType];
export const KARKUN_TRAINING_DELIVERY_TYPES = Object.values(KarkunTrainingDeliveryType);
export const KarkunTrainingDeliveryTypeNames: Record<KarkunTrainingDeliveryTypeValue, string> = {
  internal: 'Internal',
  external: 'External',
};

export const KarkunTrainingSessionStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type KarkunTrainingSessionStatusValue =
  (typeof KarkunTrainingSessionStatus)[keyof typeof KarkunTrainingSessionStatus];
export const KARKUN_TRAINING_SESSION_STATUSES = Object.values(KarkunTrainingSessionStatus);
export const KarkunTrainingSessionStatusNames: Record<KarkunTrainingSessionStatusValue, string> = {
  planned: 'Planned',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const KarkunTrainingSessionStatusColors: Record<KarkunTrainingSessionStatusValue, string> = {
  planned: 'blue',
  completed: 'green',
  cancelled: 'default',
};

export const KarkunTrainingAttendance = {
  PRESENT: 'present',
  ABSENT: 'absent',
} as const;
export type KarkunTrainingAttendanceValue =
  (typeof KarkunTrainingAttendance)[keyof typeof KarkunTrainingAttendance];
export const KARKUN_TRAINING_ATTENDANCES = Object.values(KarkunTrainingAttendance);
export const KarkunTrainingAttendanceNames: Record<KarkunTrainingAttendanceValue, string> = {
  present: 'Present',
  absent: 'Absent',
};

export const KarkunTrainingResult = {
  PASS: 'pass',
  FAIL: 'fail',
  NOT_ASSESSED: 'n/a',
} as const;
export type KarkunTrainingResultValue =
  (typeof KarkunTrainingResult)[keyof typeof KarkunTrainingResult];
export const KARKUN_TRAINING_RESULTS = Object.values(KarkunTrainingResult);
export const KarkunTrainingResultNames: Record<KarkunTrainingResultValue, string> = {
  pass: 'Pass',
  fail: 'Fail',
  'n/a': 'Not Assessed',
};

// ---------------------------------------------------------------------------
// Files kept against karkun quality records. Stored in object storage under
// StorageFolders.HrKarkunFiles; private, served through presigned URLs.
// ---------------------------------------------------------------------------

/** What a karkun file can belong to. Later phases add their owners here. */
export const KarkunFileOwnerType = {
  COMPETENCE: 'competence',
  TRAINING_SESSION: 'training-session',
  NCR: 'ncr',
  AUDIT: 'audit',
} as const;
export type KarkunFileOwnerTypeValue =
  (typeof KarkunFileOwnerType)[keyof typeof KarkunFileOwnerType];
export const KARKUN_FILE_OWNER_TYPES = Object.values(KarkunFileOwnerType);

export const KarkunFileStatus = {
  // The upload URL was handed out; the file may not be stored yet.
  PENDING: 'pending',
  READY: 'ready',
} as const;
export type KarkunFileStatusValue = (typeof KarkunFileStatus)[keyof typeof KarkunFileStatus];

export const MAX_KARKUN_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_KARKUN_FILE_TYPES = [
  'application/pdf',
  'image/*',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
export const KARKUN_FILE_UPLOAD_URL_EXPIRY_SECONDS = 15 * 60;
export const KARKUN_FILE_DOWNLOAD_URL_EXPIRY_SECONDS = 5 * 60;

// ---------------------------------------------------------------------------
// Controlled documents for karkuns (policies, SOPs, duty briefings...). Each
// revision's text is Markdown, in English (required) and Urdu (optional).
// ---------------------------------------------------------------------------

export const KarkunDocumentCategory = {
  POLICY: 'policy',
  SOP: 'sop',
  CODE_OF_CONDUCT: 'code-of-conduct',
  DUTY_BRIEFING: 'duty-briefing',
  FORM: 'form',
  OTHER: 'other',
} as const;
export type KarkunDocumentCategoryValue =
  (typeof KarkunDocumentCategory)[keyof typeof KarkunDocumentCategory];
export const KARKUN_DOCUMENT_CATEGORIES = Object.values(KarkunDocumentCategory);
export const KarkunDocumentCategoryNames: Record<KarkunDocumentCategoryValue, string> = {
  policy: 'Policy',
  sop: 'SOP',
  'code-of-conduct': 'Code of Conduct',
  'duty-briefing': 'Duty Briefing',
  form: 'Form',
  other: 'Other',
};

export const KarkunDocumentStatus = {
  ACTIVE: 'active',
  OBSOLETE: 'obsolete',
} as const;
export type KarkunDocumentStatusValue =
  (typeof KarkunDocumentStatus)[keyof typeof KarkunDocumentStatus];
export const KARKUN_DOCUMENT_STATUSES = Object.values(KarkunDocumentStatus);
export const KarkunDocumentStatusNames: Record<KarkunDocumentStatusValue, string> = {
  active: 'Active',
  obsolete: 'Obsolete',
};
export const KarkunDocumentStatusColors: Record<KarkunDocumentStatusValue, string> = {
  active: 'green',
  obsolete: 'default',
};

/**
 * draft → submitted → approved. Returning a submitted revision sends it back
 * to draft with the reason. Approving one supersedes the previous approved
 * revision. A draft or submitted revision can be withdrawn.
 */
export const KarkunDocumentRevisionStatus = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  SUPERSEDED: 'superseded',
  WITHDRAWN: 'withdrawn',
} as const;
export type KarkunDocumentRevisionStatusValue =
  (typeof KarkunDocumentRevisionStatus)[keyof typeof KarkunDocumentRevisionStatus];
export const KARKUN_DOCUMENT_REVISION_STATUSES = Object.values(KarkunDocumentRevisionStatus);
export const OPEN_KARKUN_DOCUMENT_REVISION_STATUSES: KarkunDocumentRevisionStatusValue[] = [
  KarkunDocumentRevisionStatus.DRAFT,
  KarkunDocumentRevisionStatus.SUBMITTED,
];
export const KarkunDocumentRevisionStatusNames: Record<KarkunDocumentRevisionStatusValue, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  superseded: 'Superseded',
  withdrawn: 'Withdrawn',
};
export const KarkunDocumentRevisionStatusColors: Record<KarkunDocumentRevisionStatusValue, string> = {
  draft: 'default',
  submitted: 'blue',
  approved: 'green',
  superseded: 'default',
  withdrawn: 'default',
};

/**
 * Who a document applies to: the karkuns on the teams of a duty, the members
 * of a team, or one karkun.
 */
export const KarkunDocumentTargetType = {
  DUTY: 'duty',
  TEAM: 'team',
  PERSON: 'person',
} as const;
export type KarkunDocumentTargetTypeValue =
  (typeof KarkunDocumentTargetType)[keyof typeof KarkunDocumentTargetType];
export const KARKUN_DOCUMENT_TARGET_TYPES = Object.values(KarkunDocumentTargetType);

/** How an acknowledgement was given. Only HR records them for now. */
export const KarkunAcknowledgementMethod = {
  HR_RECORDED: 'hr-recorded',
  // Reserved: the karkun acknowledging it themselves (mobile).
  SELF: 'self',
} as const;
export type KarkunAcknowledgementMethodValue =
  (typeof KarkunAcknowledgementMethod)[keyof typeof KarkunAcknowledgementMethod];
export const KARKUN_ACKNOWLEDGEMENT_METHODS = Object.values(KarkunAcknowledgementMethod);

export const DEFAULT_KARKUN_DOCUMENT_REVIEW_MONTHS = 12;
export const MAX_KARKUN_DOCUMENT_REVIEW_MONTHS = 120;
/** The languages a karkun document revision's text is kept in. English is required, Urdu optional. */
export const KarkunDocumentLanguage = {
  ENGLISH: 'en',
  URDU: 'ur',
} as const;
export type KarkunDocumentLanguageValue =
  (typeof KarkunDocumentLanguage)[keyof typeof KarkunDocumentLanguage];
export const KARKUN_DOCUMENT_LANGUAGES = Object.values(KarkunDocumentLanguage);
export const KarkunDocumentLanguageNames: Record<KarkunDocumentLanguageValue, string> = {
  en: 'English',
  ur: 'Urdu',
};

/** Longest Markdown content of one karkun document revision, per language, in characters. */
export const MAX_KARKUN_DOCUMENT_CONTENT_LENGTH = 200_000;

// ---------------------------------------------------------------------------
// Induction: a checklist HR takes a karkun through.
// ---------------------------------------------------------------------------

export const KarkunInductionStatus = {
  OPEN: 'open',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type KarkunInductionStatusValue =
  (typeof KarkunInductionStatus)[keyof typeof KarkunInductionStatus];
export const KARKUN_INDUCTION_STATUSES = Object.values(KarkunInductionStatus);
export const KarkunInductionStatusNames: Record<KarkunInductionStatusValue, string> = {
  open: 'Open',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const KarkunInductionStatusColors: Record<KarkunInductionStatusValue, string> = {
  open: 'blue',
  completed: 'green',
  cancelled: 'default',
};

/** An induction still open this many days after it started is overdue. */
export const KARKUN_INDUCTION_OVERDUE_DAYS = 30;

// ---------------------------------------------------------------------------
// Nonconformance and corrective action (NCRs) about duties.
// ---------------------------------------------------------------------------

export const KarkunNcrSource = {
  AUDIT: 'audit',
  INCIDENT: 'incident',
  COMPLAINT: 'complaint',
  GRIEVANCE: 'grievance',
  SOP_CHECK: 'sop-check',
  OTHER: 'other',
} as const;
export type KarkunNcrSourceValue = (typeof KarkunNcrSource)[keyof typeof KarkunNcrSource];
export const KARKUN_NCR_SOURCES = Object.values(KarkunNcrSource);
export const KarkunNcrSourceNames: Record<KarkunNcrSourceValue, string> = {
  audit: 'Duty readiness audit',
  incident: 'Incident',
  complaint: 'Complaint',
  grievance: 'Grievance',
  'sop-check': 'SOP compliance check',
  other: 'Other',
};

export const KarkunNcrSeverity = {
  MINOR: 'minor',
  MAJOR: 'major',
  CRITICAL: 'critical',
} as const;
export type KarkunNcrSeverityValue = (typeof KarkunNcrSeverity)[keyof typeof KarkunNcrSeverity];
export const KARKUN_NCR_SEVERITIES = Object.values(KarkunNcrSeverity);
export const KarkunNcrSeverityNames: Record<KarkunNcrSeverityValue, string> = {
  minor: 'Minor',
  major: 'Major',
  critical: 'Critical',
};
export const KarkunNcrSeverityColors: Record<KarkunNcrSeverityValue, string> = {
  minor: 'default',
  major: 'orange',
  critical: 'red',
};

/**
 * open → investigating → action-planned → implemented → verified → closed.
 * Verification that finds the actions not effective sends it back to
 * action-planned. Anything before closed can be cancelled.
 */
export const KarkunNcrStatus = {
  OPEN: 'open',
  INVESTIGATING: 'investigating',
  ACTION_PLANNED: 'action-planned',
  IMPLEMENTED: 'implemented',
  VERIFIED: 'verified',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
} as const;
export type KarkunNcrStatusValue = (typeof KarkunNcrStatus)[keyof typeof KarkunNcrStatus];
export const KARKUN_NCR_STATUSES = Object.values(KarkunNcrStatus);
export const OPEN_KARKUN_NCR_STATUSES: KarkunNcrStatusValue[] = [
  KarkunNcrStatus.OPEN,
  KarkunNcrStatus.INVESTIGATING,
  KarkunNcrStatus.ACTION_PLANNED,
  KarkunNcrStatus.IMPLEMENTED,
  KarkunNcrStatus.VERIFIED,
];
export const KarkunNcrStatusNames: Record<KarkunNcrStatusValue, string> = {
  open: 'Open',
  investigating: 'Investigating',
  'action-planned': 'Action planned',
  implemented: 'Implemented',
  verified: 'Verified',
  closed: 'Closed',
  cancelled: 'Cancelled',
};
export const KarkunNcrStatusColors: Record<KarkunNcrStatusValue, string> = {
  open: 'blue',
  investigating: 'geekblue',
  'action-planned': 'purple',
  implemented: 'cyan',
  verified: 'lime',
  closed: 'green',
  cancelled: 'default',
};

// ---------------------------------------------------------------------------
// Duty readiness audits.
// ---------------------------------------------------------------------------

/** planned → in-progress → completed; planned or in-progress can be cancelled. */
export const KarkunAuditStatus = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type KarkunAuditStatusValue = (typeof KarkunAuditStatus)[keyof typeof KarkunAuditStatus];
export const KARKUN_AUDIT_STATUSES = Object.values(KarkunAuditStatus);
export const KarkunAuditStatusNames: Record<KarkunAuditStatusValue, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const KarkunAuditStatusColors: Record<KarkunAuditStatusValue, string> = {
  planned: 'blue',
  'in-progress': 'purple',
  completed: 'green',
  cancelled: 'default',
};

export const KarkunAuditFindingResult = {
  CONFORM: 'conform',
  NONCONFORM: 'nonconform',
  OBSERVATION: 'observation',
  NOT_APPLICABLE: 'not-applicable',
} as const;
export type KarkunAuditFindingResultValue =
  (typeof KarkunAuditFindingResult)[keyof typeof KarkunAuditFindingResult];
export const KARKUN_AUDIT_FINDING_RESULTS = Object.values(KarkunAuditFindingResult);
export const KarkunAuditFindingResultNames: Record<KarkunAuditFindingResultValue, string> = {
  conform: 'Conforms',
  nonconform: 'Nonconformity',
  observation: 'Observation',
  'not-applicable': 'Not applicable',
};
export const KarkunAuditFindingResultColors: Record<KarkunAuditFindingResultValue, string> = {
  conform: 'green',
  nonconform: 'red',
  observation: 'orange',
  'not-applicable': 'default',
};

/** Checklist items the ERP can check itself, from the quality and duty records. */
export const KarkunAuditAutoCheck = {
  MISSING_MANDATORY_COMPETENCE: 'missing-mandatory-competence',
  EXPIRED_COMPETENCE: 'expired-competence',
  DOCUMENT_NOT_ACKNOWLEDGED: 'document-not-acknowledged',
  INDUCTION_OVERDUE: 'induction-overdue',
  SHIFT_WITHOUT_COORDINATOR: 'shift-without-coordinator',
  SHIFT_NOT_COVERED: 'shift-not-covered',
} as const;
export type KarkunAuditAutoCheckValue =
  (typeof KarkunAuditAutoCheck)[keyof typeof KarkunAuditAutoCheck];
export const KARKUN_AUDIT_AUTO_CHECKS = Object.values(KarkunAuditAutoCheck);
export const KarkunAuditAutoCheckNames: Record<KarkunAuditAutoCheckValue, string> = {
  'missing-mandatory-competence': 'Mandatory competences held',
  'expired-competence': 'No expired competences',
  'document-not-acknowledged': 'Documents acknowledged',
  'induction-overdue': 'Inductions finished within 30 days',
  'shift-without-coordinator': 'Every covered shift has a coordinator',
  'shift-not-covered': 'Every shift has a team',
};

/** The window attendance reliability and "no duty lately" look back over. */
export const KARKUN_ATTENDANCE_WINDOW_DAYS = 90;
