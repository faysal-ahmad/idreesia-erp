import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.hrKarkuns;

export default class SubModulePaths {
  // ******************************************************************************
  // Karkuns
  // ******************************************************************************
  static karkunsPath = `${base}/karkuns`;
  static karkunsNewFormPath = `${SubModulePaths.karkunsPath}/new`;
  static karkunsPrintPath = (karkunId = ':karkunId') =>
    `${SubModulePaths.karkunsPath}/print/${karkunId}`;
  static karkunsPrintListPath = `${SubModulePaths.karkunsPath}/print-list`;
  static karkunsEditFormPath = (karkunId = ':karkunId') =>
    `${SubModulePaths.karkunsPath}/${karkunId}`;

  // ******************************************************************************
  // AI assistant
  // ******************************************************************************
  static aiAssistantPath = `${base}/ai-assistant`;

  // ******************************************************************************
  // Duty Roster
  // ******************************************************************************
  static dutyRosterPath = `${base}/duty-roster`;

  // ******************************************************************************
  // Attendance Report
  // ******************************************************************************
  static attendanceReportPath = `${base}/attendance-report`;
  static attendanceReportPrintSheetPath = `${SubModulePaths.attendanceReportPath}/print-attendance-sheet`;

  // ******************************************************************************
  // Quality
  // ******************************************************************************
  static qmsDashboardPath = `${base}/quality-dashboard`;
  static skillsMatrixPath = `${base}/skills-matrix`;
  static expiringCompetencesPath = `${base}/expiring-competences`;
  static trainingPath = `${base}/training`;
  static trainingSessionPath = (sessionId = ':sessionId') =>
    `${SubModulePaths.trainingPath}/${sessionId}`;
  static documentsPath = `${base}/documents`;
  static documentPath = (documentId = ':documentId') =>
    `${SubModulePaths.documentsPath}/${documentId}`;
  static documentRevisionPath = (documentId = ':documentId', revisionId = ':revisionId') =>
    `${SubModulePaths.documentsPath}/${documentId}/revisions/${revisionId}`;
  static ncrsPath = `${base}/corrective-actions`;
  static ncrPath = (ncrId = ':ncrId') => `${SubModulePaths.ncrsPath}/${ncrId}`;
  static auditsPath = `${base}/audits`;
  static auditPath = (auditId = ':auditId') => `${SubModulePaths.auditsPath}/${auditId}`;
  static sopRulesPath = `${base}/sop-rules`;
  static sopFindingsPath = `${base}/sop-findings`;

  // ******************************************************************************
  // Setup
  // ******************************************************************************
  static msDutiesPath = `${base}/ms-duties`;
  static teamsPath = `${base}/teams`;
  static competenciesPath = `${base}/competencies`;
  static trainingCoursesPath = `${base}/training-courses`;
  static inductionTemplatesPath = `${base}/induction-templates`;
  static auditChecklistsPath = `${base}/audit-checklists`;

  // ******************************************************************************
  // Administration
  // ******************************************************************************
  static auditLogsPath = `${base}/audit-logs`;
  static permissionsPath = `${base}/permissions`;
}
