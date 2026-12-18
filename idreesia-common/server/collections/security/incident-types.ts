/*
 * Document types of the Security incident collections.
 */

interface Audited {
  createdAt?: Date;
  createdBy?: string;
  updatedAt?: Date;
  updatedBy?: string;
}

export interface SecurityIncidentCategoryDocument extends Audited {
  _id: string;
  name: string;
  description?: string | null;
  defaultSeverity: string;
  systemKey?: string | null;
  isActive: boolean;
}

export interface SecurityAreaDocument extends Audited {
  _id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
}

export interface SecurityIncidentPerson {
  _id: string;
  role: string;
  personId?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  notes?: string | null;
}

export interface SecurityIncidentTimelineEntry {
  _id: string;
  at: Date;
  text: string;
  by: string;
}

export interface SecurityIncidentAction {
  _id: string;
  type: string;
  description: string;
  ownerPersonId?: string | null;
  dueDate: Date;
  completedOn?: Date | null;
  completedBy?: string | null;
  remarks?: string | null;
}

export interface SecurityIncidentVerification {
  effective: boolean;
  remarks?: string | null;
  verifiedOn: Date;
  verifiedBy: string;
}

export interface SecurityIncidentReopening {
  reason: string;
  at: Date;
  by: string;
}

export interface SecurityIncidentDocument extends Audited {
  _id: string;
  incidentNo: string;
  title: string;
  occurredAt: Date;
  reportedAt: Date;
  reportedBy: string;
  categoryId: string;
  severity: string;
  source: string;
  sourceRefId?: string | null;
  eventId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  locationText?: string | null;
  riskId?: string | null;
  description: string;
  immediateActionTaken?: string | null;
  people: SecurityIncidentPerson[];
  timeline: SecurityIncidentTimelineEntry[];
  investigatorPersonId?: string | null;
  findings?: string | null;
  rootCause?: string | null;
  rootCauseCategory?: string | null;
  contributingFactors?: string[] | null;
  isRestricted: boolean;
  status: string;
  actions: SecurityIncidentAction[];
  verifications: SecurityIncidentVerification[];
  acknowledgedAt?: Date | null;
  implementedAt?: Date | null;
  noActionReason?: string | null;
  closedAt?: Date | null;
  closedBy?: string | null;
  cancelledAt?: Date | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  reopenings: SecurityIncidentReopening[];
  version: number;
}

export interface SecurityFileDocument extends Audited {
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

export interface SecurityCounterDocument {
  _id: string;
  type: string;
  year: number;
  seq: number;
}

export interface SecurityRestrictionDocument extends Audited {
  _id: string;
  personId?: string | null;
  name?: string | null;
  cnicNumber?: string | null;
  phoneNumber?: string | null;
  cnicDigits?: string | null;
  phoneDigits?: string[] | null;
  type: string;
  reason: string;
  scope: string;
  incidentIds: string[];
  effectiveFrom: Date;
  effectiveTo?: Date | null;
  status: string;
  liftedAt?: Date | null;
  liftedBy?: string | null;
  liftedReason?: string | null;
  version: number;
}

export interface SecurityLostFoundItemDocument extends Audited {
  _id: string;
  itemNo: string;
  kind: string;
  description: string;
  occurredAt: Date;
  reportedAt: Date;
  reportedBy: string;
  eventId?: string | null;
  areaId?: string | null;
  locationText?: string | null;
  contactName?: string | null;
  contactPhone?: string | null;
  contactCnic?: string | null;
  storedAt?: string | null;
  status: string;
  matchedItemId?: string | null;
  matchedAt?: Date | null;
  matchedBy?: string | null;
  returnedToName?: string | null;
  returnedToCnic?: string | null;
  returnedToPhone?: string | null;
  returnNote?: string | null;
  returnedAt?: Date | null;
  returnedBy?: string | null;
  disposalNote?: string | null;
  disposedAt?: Date | null;
  disposedBy?: string | null;
  version: number;
}

export interface SecurityEventReviewDocument extends Audited {
  // The event's _id.
  _id: string;
  lessonsLearned?: string | null;
}

export interface SecurityRiskReview {
  at: Date;
  by: string;
  notes?: string | null;
}

export interface SecurityRiskDocument extends Audited {
  _id: string;
  riskNo: string;
  title: string;
  description?: string | null;
  eventId?: string | null;
  areaId?: string | null;
  likelihood: number;
  impact: number;
  controls: string[];
  residualLikelihood?: number | null;
  residualImpact?: number | null;
  ownerPersonId?: string | null;
  reviewDate?: Date | null;
  reviews: SecurityRiskReview[];
  status: string;
  closedAt?: Date | null;
  closedBy?: string | null;
  closureReason?: string | null;
  version: number;
}

export interface SecurityInspectionChecklistItem {
  _id: string;
  title: string;
  guidance?: string | null;
}

export interface SecurityInspectionChecklistDocument extends Audited {
  _id: string;
  name: string;
  items: SecurityInspectionChecklistItem[];
  isActive: boolean;
}

export interface SecurityInspectionFinding {
  _id: string;
  itemId?: string | null;
  title: string;
  guidance?: string | null;
  result?: string | null;
  notes?: string | null;
  incidentId?: string | null;
}

export interface SecurityInspectionDocument extends Audited {
  _id: string;
  inspectionNo: string;
  title: string;
  checklistId: string;
  checklistName: string;
  inspectionDate: Date;
  inspectorPersonId?: string | null;
  boothId?: string | null;
  areaId?: string | null;
  eventId?: string | null;
  status: string;
  findings: SecurityInspectionFinding[];
  startedAt?: Date | null;
  startedBy?: string | null;
  completedAt?: Date | null;
  completedBy?: string | null;
  cancelledAt?: Date | null;
  cancelledBy?: string | null;
  cancellationReason?: string | null;
  version: number;
}

export interface SecurityDrillDocument extends Audited {
  _id: string;
  drillNo: string;
  drillType: string;
  title: string;
  eventId?: string | null;
  areaId?: string | null;
  conductedAt: Date;
  coordinatorPersonId?: string | null;
  participants?: number | null;
  durationMinutes?: number | null;
  observations?: string | null;
  outcome: string;
  incidentIds: string[];
  version: number;
}
