/* Document types of the HR - Employees quality (QMS) collections. */

interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface JobRequirement {
  competencyId: string;
  requiredLevel: number;
  isMandatory: boolean;
}

export interface CompetencyDocument extends Audited {
  _id: string;
  name: string;
  category: string;
  description?: string | null;
  validityMonths?: number | null;
  isActive: boolean;
}

export interface EmployeeCompetenceDocument extends Audited {
  _id: string;
  personId: string;
  competencyId: string;
  level: number;
  achievedOn: Date;
  expiresOn?: Date | null;
  source: string;
  trainingSessionId?: string | null;
  remarks?: string | null;
  verifiedAt?: Date | null;
  verifiedBy?: string | null;
  isCurrent: boolean;
}

export interface TrainingCourseDocument extends Audited {
  _id: string;
  title: string;
  description?: string | null;
  competencies: { competencyId: string; level: number }[];
  durationHours?: number | null;
  deliveryType: string;
  isActive: boolean;
}

export interface TrainingEffectiveness {
  rating: number;
  remarks?: string | null;
  evaluatedOn: Date;
  evaluatedBy: string;
}

export interface TrainingAttendee {
  personId: string;
  attendance?: string | null;
  result?: string | null;
  score?: number | null;
  remarks?: string | null;
  effectiveness?: TrainingEffectiveness | null;
}

export interface TrainingSessionDocument extends Audited {
  _id: string;
  courseId: string;
  title: string;
  scheduledOn: Date;
  endsOn?: Date | null;
  trainerPersonId?: string | null;
  trainerName?: string | null;
  venue?: string | null;
  remarks?: string | null;
  status: string;
  attendees: TrainingAttendee[];
  completedAt?: Date;
  completedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}

export interface HrFileDocument extends Audited {
  _id: string;
  ownerType: string;
  ownerId: string;
  name: string;
  fileName: string;
  mimeType: string;
  size: number;
  fileKey: string;
  status: string;
  uploadExpiresAt?: Date;
}

export interface HrDocumentDocument extends Audited {
  _id: string;
  documentNo: string;
  title: string;
  category: string;
  description?: string | null;
  ownerPersonId?: string | null;
  reviewIntervalMonths: number;
  currentRevisionId?: string | null;
  effectiveDate?: Date | null;
  reviewDueDate?: Date | null;
  lastReviewedAt?: Date | null;
  lastReviewedBy?: string | null;
  status: string;
  version: number;
}

export interface HrDocumentRevisionDocument extends Audited {
  _id: string;
  documentId: string;
  revisionNo: number;
  changeSummary?: string | null;
  /** The document text in English, in Markdown: the reference version. */
  englishContent?: string | null;
  /** The document text in Urdu, in Markdown. */
  urduContent?: string | null;
  /** When each language's text last changed. */
  englishUpdatedAt?: Date | null;
  urduUpdatedAt?: Date | null;
  status: string;
  submittedAt?: Date;
  submittedBy?: string;
  returnedAt?: Date;
  returnedBy?: string;
  returnReason?: string | null;
  approvedAt?: Date;
  approvedBy?: string;
  effectiveDate?: Date;
  supersededAt?: Date;
  withdrawnAt?: Date;
  withdrawnBy?: string;
  version: number;
}

export interface HrDocumentAssignmentDocument extends Audited {
  _id: string;
  documentId: string;
  targetType: string;
  targetId: string;
}

export interface HrDocumentAcknowledgementDocument extends Audited {
  _id: string;
  documentId: string;
  revisionId: string;
  personId: string;
  acknowledgedAt: Date;
  method: string;
  recordedBy?: string | null;
}

export interface InductionTemplateItem {
  _id: string;
  title: string;
  documentId?: string | null;
  courseId?: string | null;
}

export interface InductionTemplateDocument extends Audited {
  _id: string;
  name: string;
  jobIds: string[];
  items: InductionTemplateItem[];
  isActive: boolean;
}

export interface InductionItem extends InductionTemplateItem {
  completedOn?: Date | null;
  completedBy?: string | null;
  remarks?: string | null;
}

export interface InductionDocument extends Audited {
  _id: string;
  personId: string;
  templateId: string;
  templateName: string;
  startedOn: Date;
  items: InductionItem[];
  status: string;
  completedAt?: Date | null;
  version: number;
}

export interface AppraisalCriterion {
  _id: string;
  title: string;
  description?: string | null;
  weight?: number | null;
}

export interface AppraisalTemplateDocument extends Audited {
  _id: string;
  name: string;
  type: string;
  ratingLabels: string[];
  criteria: AppraisalCriterion[];
  isActive: boolean;
}

export interface AppraisalRating {
  criterionId: string;
  title: string;
  description?: string | null;
  weight?: number | null;
  rating?: number | null;
  comments?: string | null;
}

export interface AppraisalDocument extends Audited {
  _id: string;
  personId: string;
  templateId: string;
  templateName: string;
  type: string;
  periodFrom: Date;
  periodTo: Date;
  reviewerPersonId?: string | null;
  ratingLabels: string[];
  ratings: AppraisalRating[];
  overallRating?: number | null;
  strengths?: string | null;
  improvements?: string | null;
  recommendedCourseIds?: string[];
  status: string;
  submittedAt?: Date;
  submittedBy?: string;
  returnedAt?: Date;
  returnedBy?: string;
  returnReason?: string | null;
  reviewedAt?: Date;
  reviewedBy?: string;
  reviewerComments?: string | null;
  acknowledgedAt?: Date;
  ackMethod?: string;
  ackRecordedBy?: string;
  employeeComments?: string | null;
  closedAt?: Date;
  closedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}

export interface HrCounterDocument {
  _id: string;
  type: string;
  year: number;
  seq: number;
}

export interface NcrAction {
  _id: string;
  description: string;
  ownerPersonId?: string | null;
  dueDate: Date;
  completedOn?: Date | null;
  completedBy?: string | null;
  remarks?: string | null;
}

export interface NcrVerification {
  effective: boolean;
  remarks?: string | null;
  verifiedOn: Date;
  verifiedBy: string;
}

export interface NcrDocument extends Audited {
  _id: string;
  ncrNo: string;
  title: string;
  raisedOn: Date;
  personId?: string | null;
  jobId?: string | null;
  source: string;
  sourceRefId?: string | null;
  severity: string;
  description: string;
  rootCause?: string | null;
  isRestricted: boolean;
  status: string;
  actions: NcrAction[];
  verifications: NcrVerification[];
  closedAt?: Date;
  closedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}

export interface DisciplinaryActionDocument extends Audited {
  _id: string;
  personId: string;
  type: string;
  issuedOn: Date;
  reason: string;
  outcome?: string | null;
  ncrId?: string | null;
  status: string;
  closedOn?: Date | null;
  closedBy?: string | null;
}

export interface AuditChecklistItem {
  _id: string;
  title: string;
  guidance?: string | null;
  autoCheck?: string | null;
}

export interface AuditChecklistDocument extends Audited {
  _id: string;
  name: string;
  items: AuditChecklistItem[];
  isActive: boolean;
}

export interface AuditFinding {
  _id: string;
  itemId?: string | null;
  title: string;
  guidance?: string | null;
  autoCheck?: string | null;
  result?: string | null;
  notes?: string | null;
  affectedPersonIds?: string[];
  ncrId?: string | null;
}

export interface HrAuditDocument extends Audited {
  _id: string;
  auditNo: string;
  title: string;
  checklistId: string;
  checklistName: string;
  auditDate: Date;
  auditorPersonId?: string | null;
  // Empty: every job.
  jobIds: string[];
  status: string;
  findings: AuditFinding[];
  startedAt?: Date;
  startedBy?: string;
  completedAt?: Date;
  completedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}
