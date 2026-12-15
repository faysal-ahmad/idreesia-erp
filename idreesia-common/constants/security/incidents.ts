/*
 * Security incidents: what happened, who was involved, the investigation and
 * the corrective actions taken. Nonconformances stay in the HR modules; in
 * Security a procedure breach is an incident of its own category.
 */

export const SecurityIncidentSeverity = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
} as const;
export type SecurityIncidentSeverityValue =
  (typeof SecurityIncidentSeverity)[keyof typeof SecurityIncidentSeverity];
export const SECURITY_INCIDENT_SEVERITIES = Object.values(SecurityIncidentSeverity);
export const SecurityIncidentSeverityNames: Record<SecurityIncidentSeverityValue, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};
export const SecurityIncidentSeverityColors: Record<SecurityIncidentSeverityValue, string> = {
  low: 'default',
  medium: 'gold',
  high: 'orange',
  critical: 'red',
};

/**
 * reported → investigating → action-planned → implemented → verified → closed.
 * A verification that finds the actions did not work sends it back to
 * action-planned. An incident that needs no action can be closed straight
 * from reported or investigating, with the reason. Anything before closed can
 * be cancelled; a closed incident can only be reopened, back to investigating.
 */
export const SecurityIncidentStatus = {
  REPORTED: 'reported',
  INVESTIGATING: 'investigating',
  ACTION_PLANNED: 'action-planned',
  IMPLEMENTED: 'implemented',
  VERIFIED: 'verified',
  CLOSED: 'closed',
  CANCELLED: 'cancelled',
} as const;
export type SecurityIncidentStatusValue =
  (typeof SecurityIncidentStatus)[keyof typeof SecurityIncidentStatus];
export const SECURITY_INCIDENT_STATUSES = Object.values(SecurityIncidentStatus);
export const OPEN_SECURITY_INCIDENT_STATUSES: SecurityIncidentStatusValue[] = [
  SecurityIncidentStatus.REPORTED,
  SecurityIncidentStatus.INVESTIGATING,
  SecurityIncidentStatus.ACTION_PLANNED,
  SecurityIncidentStatus.IMPLEMENTED,
  SecurityIncidentStatus.VERIFIED,
];
export const SecurityIncidentStatusNames: Record<SecurityIncidentStatusValue, string> = {
  reported: 'Reported',
  investigating: 'Investigating',
  'action-planned': 'Action planned',
  implemented: 'Implemented',
  verified: 'Verified',
  closed: 'Closed',
  cancelled: 'Cancelled',
};
export const SecurityIncidentStatusColors: Record<SecurityIncidentStatusValue, string> = {
  reported: 'blue',
  investigating: 'geekblue',
  'action-planned': 'purple',
  implemented: 'cyan',
  verified: 'lime',
  closed: 'green',
  cancelled: 'default',
};

/** Where an incident came from. Inspections, drills and alerts raise them in later phases. */
export const SecurityIncidentSource = {
  DIRECT: 'direct',
  INSPECTION: 'inspection',
  DRILL: 'drill',
  SECURITY_SERVER_ALERT: 'security-server-alert',
} as const;
export type SecurityIncidentSourceValue =
  (typeof SecurityIncidentSource)[keyof typeof SecurityIncidentSource];
export const SECURITY_INCIDENT_SOURCES = Object.values(SecurityIncidentSource);
export const SecurityIncidentSourceNames: Record<SecurityIncidentSourceValue, string> = {
  direct: 'Reported directly',
  inspection: 'Inspection',
  drill: 'Drill',
  'security-server-alert': 'Security server alert',
};

/** The part a person played in an incident. */
export const SecurityIncidentPersonRole = {
  VICTIM: 'victim',
  WITNESS: 'witness',
  SUSPECT: 'suspect',
  REPORTER: 'reporter',
  RESPONDER: 'responder',
  OTHER: 'other',
} as const;
export type SecurityIncidentPersonRoleValue =
  (typeof SecurityIncidentPersonRole)[keyof typeof SecurityIncidentPersonRole];
export const SECURITY_INCIDENT_PERSON_ROLES = Object.values(SecurityIncidentPersonRole);
export const SecurityIncidentPersonRoleNames: Record<SecurityIncidentPersonRoleValue, string> = {
  victim: 'Victim',
  witness: 'Witness',
  suspect: 'Suspect',
  reporter: 'Reporter',
  responder: 'Responder',
  other: 'Other',
};

export const SecurityIncidentRootCauseCategory = {
  PEOPLE: 'people',
  PROCESS: 'process',
  EQUIPMENT: 'equipment',
  ENVIRONMENT: 'environment',
  EXTERNAL: 'external',
} as const;
export type SecurityIncidentRootCauseCategoryValue =
  (typeof SecurityIncidentRootCauseCategory)[keyof typeof SecurityIncidentRootCauseCategory];
export const SECURITY_INCIDENT_ROOT_CAUSE_CATEGORIES = Object.values(
  SecurityIncidentRootCauseCategory
);
export const SecurityIncidentRootCauseCategoryNames: Record<
  SecurityIncidentRootCauseCategoryValue,
  string
> = {
  people: 'People',
  process: 'Process / procedure',
  equipment: 'Equipment',
  environment: 'Environment / premises',
  external: 'External',
};

/** Containment fixes it on the spot, corrective removes the cause, preventive stops it elsewhere. */
export const SecurityIncidentActionType = {
  CONTAINMENT: 'containment',
  CORRECTIVE: 'corrective',
  PREVENTIVE: 'preventive',
} as const;
export type SecurityIncidentActionTypeValue =
  (typeof SecurityIncidentActionType)[keyof typeof SecurityIncidentActionType];
export const SECURITY_INCIDENT_ACTION_TYPES = Object.values(SecurityIncidentActionType);
export const SecurityIncidentActionTypeNames: Record<SecurityIncidentActionTypeValue, string> = {
  containment: 'Containment',
  corrective: 'Corrective',
  preventive: 'Preventive',
};

/** Categories the system relies on, seeded by the migration. */
export const SecurityIncidentCategoryKey = {
  PROCEDURE_BREACH: 'procedure-breach',
} as const;

/** The categories a new install starts with. */
export const DEFAULT_SECURITY_INCIDENT_CATEGORIES: Array<{
  name: string;
  defaultSeverity: SecurityIncidentSeverityValue;
  systemKey?: string;
}> = [
  { name: 'Trespass / unauthorised entry', defaultSeverity: 'medium' },
  { name: 'Theft or loss', defaultSeverity: 'medium' },
  { name: 'Lost child', defaultSeverity: 'high' },
  { name: 'Medical emergency', defaultSeverity: 'high' },
  { name: 'Fire / evacuation', defaultSeverity: 'critical' },
  { name: 'Crowd disorder', defaultSeverity: 'high' },
  { name: 'Altercation', defaultSeverity: 'medium' },
  { name: 'Suspicious person or item', defaultSeverity: 'high' },
  { name: 'Vehicle / parking', defaultSeverity: 'low' },
  { name: 'Card misuse', defaultSeverity: 'medium' },
  { name: 'Equipment / CCTV failure', defaultSeverity: 'low' },
  {
    name: 'Procedure breach',
    defaultSeverity: 'medium',
    systemKey: SecurityIncidentCategoryKey.PROCEDURE_BREACH,
  },
];

// ---------------------------------------------------------------------------
// Security files: evidence kept against security records, in object storage.
// ---------------------------------------------------------------------------

export const SecurityFileOwnerType = {
  INCIDENT: 'incident',
  RESTRICTION: 'restriction',
  LOST_FOUND_ITEM: 'lost-found-item',
  INSPECTION: 'inspection',
  DRILL: 'drill',
} as const;
export type SecurityFileOwnerTypeValue =
  (typeof SecurityFileOwnerType)[keyof typeof SecurityFileOwnerType];
export const SECURITY_FILE_OWNER_TYPES = Object.values(SecurityFileOwnerType);

export const SecurityFileStatus = {
  // The upload URL was handed out; the file may not be stored yet.
  PENDING: 'pending',
  READY: 'ready',
} as const;

export const MAX_SECURITY_FILE_SIZE = 25 * 1024 * 1024;
export const ALLOWED_SECURITY_FILE_TYPES = [
  'application/pdf',
  'image/*',
  'video/*',
  'audio/*',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
export const SECURITY_FILE_UPLOAD_URL_EXPIRY_SECONDS = 15 * 60;
export const SECURITY_FILE_DOWNLOAD_URL_EXPIRY_SECONDS = 5 * 60;
