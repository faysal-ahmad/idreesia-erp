/*
 * Quality management (QMS) of HR - Employees: competencies, the
 * competence each employee holds, training, and the files kept as evidence.
 */

export const CompetencyCategory = {
  SKILL: 'skill',
  QUALIFICATION: 'qualification',
  CERTIFICATION: 'certification',
  TRAINING: 'training',
  BEHAVIOUR: 'behaviour',
} as const;
export type CompetencyCategoryValue =
  (typeof CompetencyCategory)[keyof typeof CompetencyCategory];
export const COMPETENCY_CATEGORIES = Object.values(CompetencyCategory);
export const CompetencyCategoryNames: Record<CompetencyCategoryValue, string> = {
  skill: 'Skill',
  qualification: 'Qualification',
  certification: 'Certification',
  training: 'Training',
  behaviour: 'Behaviour',
};

// How well someone holds a competency. A job requires a level; a person
// meets it with a record at that level or above.
export const COMPETENCY_LEVELS = [1, 2, 3, 4] as const;
export const MIN_COMPETENCY_LEVEL = 1;
export const MAX_COMPETENCY_LEVEL = 4;
export const CompetencyLevelNames: Record<number, string> = {
  1: '1 - Basic',
  2: '2 - Working',
  3: '3 - Proficient',
  4: '4 - Expert',
};

export const CompetenceSource = {
  MANUAL: 'manual',
  TRAINING: 'training',
} as const;
export type CompetenceSourceValue =
  (typeof CompetenceSource)[keyof typeof CompetenceSource];
export const COMPETENCE_SOURCES = Object.values(CompetenceSource);
export const CompetenceSourceNames: Record<CompetenceSourceValue, string> = {
  manual: 'Recorded',
  training: 'Training',
};

/**
 * Where a person stands against one of their job's requirements. Worked out
 * when asked for, never stored. "not-required" is a competency the person's
 * job doesn't ask for (it shows in the skills matrix when another job does).
 */
export const CompetenceStatus = {
  MET: 'met',
  EXPIRING: 'expiring',
  BELOW_LEVEL: 'below-level',
  EXPIRED: 'expired',
  MISSING: 'missing',
  NOT_REQUIRED: 'not-required',
} as const;
export type CompetenceStatusValue =
  (typeof CompetenceStatus)[keyof typeof CompetenceStatus];
export const COMPETENCE_STATUSES = Object.values(CompetenceStatus);
export const CompetenceStatusNames: Record<CompetenceStatusValue, string> = {
  met: 'Met',
  expiring: 'Expiring',
  'below-level': 'Below Level',
  expired: 'Expired',
  missing: 'Missing',
  'not-required': 'Not Required',
};
// antd Tag colours.
export const CompetenceStatusColors: Record<CompetenceStatusValue, string> = {
  met: 'green',
  expiring: 'gold',
  'below-level': 'orange',
  expired: 'red',
  missing: 'red',
  'not-required': 'default',
};

export const TrainingDeliveryType = {
  INTERNAL: 'internal',
  EXTERNAL: 'external',
} as const;
export type TrainingDeliveryTypeValue =
  (typeof TrainingDeliveryType)[keyof typeof TrainingDeliveryType];
export const TRAINING_DELIVERY_TYPES = Object.values(TrainingDeliveryType);
export const TrainingDeliveryTypeNames: Record<TrainingDeliveryTypeValue, string> = {
  internal: 'Internal',
  external: 'External',
};

export const TrainingSessionStatus = {
  PLANNED: 'planned',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type TrainingSessionStatusValue =
  (typeof TrainingSessionStatus)[keyof typeof TrainingSessionStatus];
export const TRAINING_SESSION_STATUSES = Object.values(TrainingSessionStatus);
export const TrainingSessionStatusNames: Record<TrainingSessionStatusValue, string> = {
  planned: 'Planned',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const TrainingSessionStatusColors: Record<TrainingSessionStatusValue, string> = {
  planned: 'blue',
  completed: 'green',
  cancelled: 'default',
};

export const TrainingAttendance = {
  PRESENT: 'present',
  ABSENT: 'absent',
} as const;
export type TrainingAttendanceValue =
  (typeof TrainingAttendance)[keyof typeof TrainingAttendance];
export const TRAINING_ATTENDANCES = Object.values(TrainingAttendance);
export const TrainingAttendanceNames: Record<TrainingAttendanceValue, string> = {
  present: 'Present',
  absent: 'Absent',
};

export const TrainingResult = {
  PASS: 'pass',
  FAIL: 'fail',
  NOT_ASSESSED: 'n/a',
} as const;
export type TrainingResultValue =
  (typeof TrainingResult)[keyof typeof TrainingResult];
export const TRAINING_RESULTS = Object.values(TrainingResult);
export const TrainingResultNames: Record<TrainingResultValue, string> = {
  pass: 'Pass',
  fail: 'Fail',
  'n/a': 'Not Assessed',
};

// ---------------------------------------------------------------------------
// Files kept by HR (evidence, training records). Stored in object storage
// under StorageFolders.HrFiles; private, served through presigned URLs.
// ---------------------------------------------------------------------------

/** What an HR file can belong to. Later QMS phases add their owners here. */
export const HrFileOwnerType = {
  COMPETENCE: 'competence',
  TRAINING_SESSION: 'training-session',
  APPRAISAL: 'appraisal',
  NCR: 'ncr',
  DISCIPLINARY: 'disciplinary',
  AUDIT: 'audit',
} as const;
export type HrFileOwnerTypeValue =
  (typeof HrFileOwnerType)[keyof typeof HrFileOwnerType];
export const HR_FILE_OWNER_TYPES = Object.values(HrFileOwnerType);

export const HrFileStatus = {
  // The upload URL was handed out; the file may not be stored yet.
  PENDING: 'pending',
  READY: 'ready',
} as const;
export type HrFileStatusValue = (typeof HrFileStatus)[keyof typeof HrFileStatus];

export const MAX_HR_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_HR_FILE_TYPES = [
  'application/pdf',
  'image/*',
  'text/plain',
  'text/csv',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];
export const HR_FILE_UPLOAD_URL_EXPIRY_SECONDS = 15 * 60;
export const HR_FILE_DOWNLOAD_URL_EXPIRY_SECONDS = 5 * 60;

// ---------------------------------------------------------------------------
// Controlled documents (policies, SOPs...). Kept in the HR module; each
// revision's text is Markdown, in English (required) and Urdu (optional).
// ---------------------------------------------------------------------------

export const HrDocumentCategory = {
  POLICY: 'policy',
  SOP: 'sop',
  CODE_OF_CONDUCT: 'code-of-conduct',
  JOB_DESCRIPTION: 'job-description',
  FORM: 'form',
  OTHER: 'other',
} as const;
export type HrDocumentCategoryValue =
  (typeof HrDocumentCategory)[keyof typeof HrDocumentCategory];
export const HR_DOCUMENT_CATEGORIES = Object.values(HrDocumentCategory);
export const HrDocumentCategoryNames: Record<HrDocumentCategoryValue, string> = {
  policy: 'Policy',
  sop: 'SOP',
  'code-of-conduct': 'Code of Conduct',
  'job-description': 'Job Description',
  form: 'Form',
  other: 'Other',
};

export const HrDocumentStatus = {
  ACTIVE: 'active',
  OBSOLETE: 'obsolete',
} as const;
export type HrDocumentStatusValue =
  (typeof HrDocumentStatus)[keyof typeof HrDocumentStatus];
export const HR_DOCUMENT_STATUSES = Object.values(HrDocumentStatus);
export const HrDocumentStatusNames: Record<HrDocumentStatusValue, string> = {
  active: 'Active',
  obsolete: 'Obsolete',
};
export const HrDocumentStatusColors: Record<HrDocumentStatusValue, string> = {
  active: 'green',
  obsolete: 'default',
};

/**
 * draft → submitted → approved. Returning a submitted revision sends it back
 * to draft with the reason. Approving one supersedes the previous approved
 * revision. A draft or submitted revision can be withdrawn.
 */
export const HrDocumentRevisionStatus = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  APPROVED: 'approved',
  SUPERSEDED: 'superseded',
  WITHDRAWN: 'withdrawn',
} as const;
export type HrDocumentRevisionStatusValue =
  (typeof HrDocumentRevisionStatus)[keyof typeof HrDocumentRevisionStatus];
export const HR_DOCUMENT_REVISION_STATUSES = Object.values(HrDocumentRevisionStatus);
export const OPEN_HR_DOCUMENT_REVISION_STATUSES: HrDocumentRevisionStatusValue[] = [
  HrDocumentRevisionStatus.DRAFT,
  HrDocumentRevisionStatus.SUBMITTED,
];
export const HrDocumentRevisionStatusNames: Record<HrDocumentRevisionStatusValue, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  superseded: 'Superseded',
  withdrawn: 'Withdrawn',
};
export const HrDocumentRevisionStatusColors: Record<HrDocumentRevisionStatusValue, string> = {
  draft: 'default',
  submitted: 'blue',
  approved: 'green',
  superseded: 'default',
  withdrawn: 'default',
};

/** Who a document applies to: everyone in a job, or one person. */
export const HrDocumentTargetType = {
  JOB: 'job',
  PERSON: 'person',
} as const;
export type HrDocumentTargetTypeValue =
  (typeof HrDocumentTargetType)[keyof typeof HrDocumentTargetType];
export const HR_DOCUMENT_TARGET_TYPES = Object.values(HrDocumentTargetType);

/** How an acknowledgement was given. Only HR records them until mobile. */
export const AcknowledgementMethod = {
  HR_RECORDED: 'hr-recorded',
  SELF: 'self',
} as const;
export type AcknowledgementMethodValue =
  (typeof AcknowledgementMethod)[keyof typeof AcknowledgementMethod];
export const ACKNOWLEDGEMENT_METHODS = Object.values(AcknowledgementMethod);

export const DEFAULT_DOCUMENT_REVIEW_MONTHS = 12;
export const MAX_DOCUMENT_REVIEW_MONTHS = 120;
/** The languages a document revision's text is kept in. English is required, Urdu optional. */
export const HrDocumentLanguage = {
  ENGLISH: 'en',
  URDU: 'ur',
} as const;
export type HrDocumentLanguageValue =
  (typeof HrDocumentLanguage)[keyof typeof HrDocumentLanguage];
export const HR_DOCUMENT_LANGUAGES = Object.values(HrDocumentLanguage);
export const HrDocumentLanguageNames: Record<HrDocumentLanguageValue, string> = {
  en: 'English',
  ur: 'Urdu',
};

/** Longest Markdown content of one document revision, per language, in characters. */
export const MAX_HR_DOCUMENT_CONTENT_LENGTH = 200_000;

// ---------------------------------------------------------------------------
// Induction: a checklist each new employee goes through.
// ---------------------------------------------------------------------------

export const InductionStatus = {
  OPEN: 'open',
  COMPLETED: 'completed',
  // Replaced by a newer induction (the employee rejoined).
  CANCELLED: 'cancelled',
} as const;
export type InductionStatusValue = (typeof InductionStatus)[keyof typeof InductionStatus];
export const INDUCTION_STATUSES = Object.values(InductionStatus);
export const InductionStatusNames: Record<InductionStatusValue, string> = {
  open: 'Open',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const InductionStatusColors: Record<InductionStatusValue, string> = {
  open: 'blue',
  completed: 'green',
  cancelled: 'default',
};

// ---------------------------------------------------------------------------
// Appraisals: rating an employee against their template's criteria.
// ---------------------------------------------------------------------------

export const AppraisalType = {
  PROBATION: 'probation',
  ANNUAL: 'annual',
  OTHER: 'other',
} as const;
export type AppraisalTypeValue = (typeof AppraisalType)[keyof typeof AppraisalType];
export const APPRAISAL_TYPES = Object.values(AppraisalType);
export const AppraisalTypeNames: Record<AppraisalTypeValue, string> = {
  probation: 'Probation',
  annual: 'Annual',
  other: 'Other',
};

/**
 * draft → submitted → reviewed → acknowledged → closed. A reviewer can
 * return a submitted appraisal to draft. Anything before closed can be
 * cancelled.
 */
export const AppraisalStatus = {
  DRAFT: 'draft',
  SUBMITTED: 'submitted',
  REVIEWED: 'reviewed',
  ACKNOWLEDGED: 'acknowledged',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
} as const;
export type AppraisalStatusValue = (typeof AppraisalStatus)[keyof typeof AppraisalStatus];
export const APPRAISAL_STATUSES = Object.values(AppraisalStatus);
export const AppraisalStatusNames: Record<AppraisalStatusValue, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  reviewed: 'Reviewed',
  acknowledged: 'Acknowledged',
  closed: 'Closed',
  cancelled: 'Cancelled',
};
export const AppraisalStatusColors: Record<AppraisalStatusValue, string> = {
  draft: 'default',
  submitted: 'blue',
  reviewed: 'purple',
  acknowledged: 'cyan',
  closed: 'green',
  cancelled: 'default',
};

export const APPRAISAL_RATING_MIN = 1;
export const APPRAISAL_RATING_MAX = 5;
/** What each rating means, unless the template says otherwise. */
export const DEFAULT_APPRAISAL_RATING_LABELS = [
  'Unsatisfactory',
  'Needs improvement',
  'Meets expectations',
  'Exceeds expectations',
  'Outstanding',
];

/** Training effectiveness is rated 1 (no effect) to 5 (very effective). */
export const EFFECTIVENESS_RATING_LABELS = [
  'No effect',
  'Little effect',
  'Some effect',
  'Effective',
  'Very effective',
];

// ---------------------------------------------------------------------------
// Nonconformance and corrective action (NCRs).
// ---------------------------------------------------------------------------

export const NcrSource = {
  AUDIT: 'audit',
  APPRAISAL: 'appraisal',
  COMPLAINT: 'complaint',
  INCIDENT: 'incident',
  GRIEVANCE: 'grievance',
  SOP_CHECK: 'sop-check',
  OTHER: 'other',
} as const;
export type NcrSourceValue = (typeof NcrSource)[keyof typeof NcrSource];
export const NCR_SOURCES = Object.values(NcrSource);
export const NcrSourceNames: Record<NcrSourceValue, string> = {
  audit: 'Internal audit',
  appraisal: 'Appraisal',
  complaint: 'Complaint',
  incident: 'Incident',
  grievance: 'Grievance',
  'sop-check': 'SOP compliance check',
  other: 'Other',
};

export const NcrSeverity = {
  MINOR: 'minor',
  MAJOR: 'major',
  CRITICAL: 'critical',
} as const;
export type NcrSeverityValue = (typeof NcrSeverity)[keyof typeof NcrSeverity];
export const NCR_SEVERITIES = Object.values(NcrSeverity);
export const NcrSeverityNames: Record<NcrSeverityValue, string> = {
  minor: 'Minor',
  major: 'Major',
  critical: 'Critical',
};
export const NcrSeverityColors: Record<NcrSeverityValue, string> = {
  minor: 'default',
  major: 'orange',
  critical: 'red',
};

/**
 * open → investigating → action-planned → implemented → verified → closed.
 * Verification that finds the actions not effective sends it back to
 * action-planned. Anything before closed can be cancelled.
 */
export const NcrStatus = {
  OPEN: 'open',
  INVESTIGATING: 'investigating',
  ACTION_PLANNED: 'action-planned',
  IMPLEMENTED: 'implemented',
  VERIFIED: 'verified',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
} as const;
export type NcrStatusValue = (typeof NcrStatus)[keyof typeof NcrStatus];
export const NCR_STATUSES = Object.values(NcrStatus);
export const OPEN_NCR_STATUSES: NcrStatusValue[] = [
  NcrStatus.OPEN,
  NcrStatus.INVESTIGATING,
  NcrStatus.ACTION_PLANNED,
  NcrStatus.IMPLEMENTED,
  NcrStatus.VERIFIED,
];
export const NcrStatusNames: Record<NcrStatusValue, string> = {
  open: 'Open',
  investigating: 'Investigating',
  'action-planned': 'Action planned',
  implemented: 'Implemented',
  verified: 'Verified',
  closed: 'Closed',
  cancelled: 'Cancelled',
};
export const NcrStatusColors: Record<NcrStatusValue, string> = {
  open: 'blue',
  investigating: 'geekblue',
  'action-planned': 'purple',
  implemented: 'cyan',
  verified: 'lime',
  closed: 'green',
  cancelled: 'default',
};

// ---------------------------------------------------------------------------
// Disciplinary records.
// ---------------------------------------------------------------------------

export const DisciplinaryType = {
  VERBAL_WARNING: 'verbal-warning',
  WRITTEN_WARNING: 'written-warning',
  SHOW_CAUSE: 'show-cause',
  FINAL_WARNING: 'final-warning',
  SUSPENSION: 'suspension',
  OTHER: 'other',
} as const;
export type DisciplinaryTypeValue = (typeof DisciplinaryType)[keyof typeof DisciplinaryType];
export const DISCIPLINARY_TYPES = Object.values(DisciplinaryType);
export const DisciplinaryTypeNames: Record<DisciplinaryTypeValue, string> = {
  'verbal-warning': 'Verbal warning',
  'written-warning': 'Written warning',
  'show-cause': 'Show cause notice',
  'final-warning': 'Final warning',
  suspension: 'Suspension',
  other: 'Other',
};

export const DisciplinaryStatus = {
  OPEN: 'open',
  CLOSED: 'closed',
} as const;
export type DisciplinaryStatusValue =
  (typeof DisciplinaryStatus)[keyof typeof DisciplinaryStatus];
export const DISCIPLINARY_STATUSES = Object.values(DisciplinaryStatus);

// ---------------------------------------------------------------------------
// Internal HR audits.
// ---------------------------------------------------------------------------

/** planned → in-progress → completed; planned or in-progress can be cancelled. */
export const HrAuditStatus = {
  PLANNED: 'planned',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const;
export type HrAuditStatusValue = (typeof HrAuditStatus)[keyof typeof HrAuditStatus];
export const HR_AUDIT_STATUSES = Object.values(HrAuditStatus);
export const HrAuditStatusNames: Record<HrAuditStatusValue, string> = {
  planned: 'Planned',
  'in-progress': 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
export const HrAuditStatusColors: Record<HrAuditStatusValue, string> = {
  planned: 'blue',
  'in-progress': 'purple',
  completed: 'green',
  cancelled: 'default',
};

export const AuditFindingResult = {
  CONFORM: 'conform',
  NONCONFORM: 'nonconform',
  OBSERVATION: 'observation',
  NOT_APPLICABLE: 'not-applicable',
} as const;
export type AuditFindingResultValue =
  (typeof AuditFindingResult)[keyof typeof AuditFindingResult];
export const AUDIT_FINDING_RESULTS = Object.values(AuditFindingResult);
export const AuditFindingResultNames: Record<AuditFindingResultValue, string> = {
  conform: 'Conforms',
  nonconform: 'Nonconformity',
  observation: 'Observation',
  'not-applicable': 'Not applicable',
};
export const AuditFindingResultColors: Record<AuditFindingResultValue, string> = {
  conform: 'green',
  nonconform: 'red',
  observation: 'orange',
  'not-applicable': 'default',
};

/** Checklist items the ERP can check itself, from the quality records. */
export const AuditAutoCheck = {
  MANDATORY_COMPETENCE_MISSING: 'mandatory-competence-missing',
  COMPETENCE_EXPIRED: 'competence-expired',
  DOCUMENT_UNACKNOWLEDGED: 'document-unacknowledged',
  INDUCTION_OPEN: 'induction-open',
  APPRAISAL_OVERDUE: 'appraisal-overdue',
} as const;
export type AuditAutoCheckValue = (typeof AuditAutoCheck)[keyof typeof AuditAutoCheck];
export const AUDIT_AUTO_CHECKS = Object.values(AuditAutoCheck);
export const AuditAutoCheckNames: Record<AuditAutoCheckValue, string> = {
  'mandatory-competence-missing': 'Mandatory competences held',
  'competence-expired': 'No expired competences',
  'document-unacknowledged': 'Documents acknowledged',
  'induction-open': 'Inductions finished within 30 days',
  'appraisal-overdue': 'Probation appraisals done',
};

/** An induction still open this many days after it started is overdue. */
export const INDUCTION_OVERDUE_DAYS = 30;
