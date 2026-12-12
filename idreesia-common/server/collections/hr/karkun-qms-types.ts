/*
 * Document types of the HR - Karkuns quality (QMS) collections. Kept apart
 * from the HR - Employees QMS types (qms-types.ts).
 */

interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

/** A competency a duty requires of the karkuns on it. */
export interface DutyRequirement {
  competencyId: string;
  requiredLevel: number;
  isMandatory: boolean;
}

export interface KarkunCompetencyDocument extends Audited {
  _id: string;
  name: string;
  category: string;
  description?: string | null;
  validityMonths?: number | null;
  isActive: boolean;
}

export interface KarkunCompetenceDocument extends Audited {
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

export interface KarkunTrainingCourseDocument extends Audited {
  _id: string;
  title: string;
  description?: string | null;
  competencies: { competencyId: string; level: number }[];
  durationHours?: number | null;
  deliveryType: string;
  isActive: boolean;
}

export interface KarkunTrainingAttendee {
  personId: string;
  attendance?: string | null;
  result?: string | null;
  score?: number | null;
  remarks?: string | null;
}

export interface KarkunTrainingSessionDocument extends Audited {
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
  attendees: KarkunTrainingAttendee[];
  completedAt?: Date;
  completedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}

export interface KarkunFileDocument extends Audited {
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

export interface KarkunDocumentDocument extends Audited {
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

export interface KarkunDocumentRevisionDocument extends Audited {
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

export interface KarkunDocumentAssignmentDocument extends Audited {
  _id: string;
  documentId: string;
  targetType: string;
  targetId: string;
}

export interface KarkunDocumentAcknowledgementDocument extends Audited {
  _id: string;
  documentId: string;
  revisionId: string;
  personId: string;
  acknowledgedAt: Date;
  method: string;
  recordedBy?: string | null;
}

export interface KarkunInductionTemplateItem {
  _id: string;
  title: string;
  documentId?: string | null;
  courseId?: string | null;
}

export interface KarkunInductionTemplateDocument extends Audited {
  _id: string;
  name: string;
  dutyIds: string[];
  items: KarkunInductionTemplateItem[];
  isActive: boolean;
}

export interface KarkunInductionItem extends KarkunInductionTemplateItem {
  completedOn?: Date | null;
  completedBy?: string | null;
  remarks?: string | null;
}

export interface KarkunInductionDocument extends Audited {
  _id: string;
  personId: string;
  templateId: string;
  templateName: string;
  startedOn: Date;
  items: KarkunInductionItem[];
  status: string;
  completedAt?: Date | null;
  cancelledAt?: Date | null;
  cancelledBy?: string | null;
  version: number;
}

export interface KarkunCounterDocument {
  _id: string;
  type: string;
  year: number;
  seq: number;
}

export interface KarkunNcrAction {
  _id: string;
  description: string;
  ownerPersonId?: string | null;
  dueDate: Date;
  completedOn?: Date | null;
  completedBy?: string | null;
  remarks?: string | null;
}

export interface KarkunNcrVerification {
  effective: boolean;
  remarks?: string | null;
  verifiedOn: Date;
  verifiedBy: string;
}

export interface KarkunNcrDocument extends Audited {
  _id: string;
  ncrNo: string;
  title: string;
  raisedOn: Date;
  dutyId?: string | null;
  locationId?: string | null;
  personId?: string | null;
  source: string;
  sourceRefId?: string | null;
  severity: string;
  description: string;
  rootCause?: string | null;
  isRestricted: boolean;
  status: string;
  actions: KarkunNcrAction[];
  verifications: KarkunNcrVerification[];
  closedAt?: Date;
  closedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}

export interface KarkunAuditChecklistItem {
  _id: string;
  title: string;
  guidance?: string | null;
  autoCheck?: string | null;
}

export interface KarkunAuditChecklistDocument extends Audited {
  _id: string;
  name: string;
  items: KarkunAuditChecklistItem[];
  isActive: boolean;
}

export interface KarkunAuditFinding {
  _id: string;
  itemId?: string | null;
  title: string;
  guidance?: string | null;
  autoCheck?: string | null;
  result?: string | null;
  notes?: string | null;
  /** The result and notes came from the automatic check (not recorded by hand). */
  isAutoResult?: boolean | null;
  affectedPersonIds?: string[];
  ncrId?: string | null;
}

export interface KarkunAuditDocument extends Audited {
  _id: string;
  auditNo: string;
  title: string;
  checklistId: string;
  checklistName: string;
  auditDate: Date;
  auditorPersonId?: string | null;
  // Empty: every non-mehfil duty.
  dutyIds: string[];
  status: string;
  findings: KarkunAuditFinding[];
  startedAt?: Date;
  startedBy?: string;
  completedAt?: Date;
  completedBy?: string;
  cancelledAt?: Date;
  cancelledBy?: string;
  cancellationReason?: string | null;
  version: number;
}
