import { ModulePaths } from 'meteor/idreesia-common/constants';

const base = ModulePaths.hrEmployees;

export default class SubModulePaths {
  // ******************************************************************************
  // Employees
  // ******************************************************************************
  static employeesPath = `${base}/employees`;
  static employeePrintPath = (employeeId = ':employeeId') =>
    `${SubModulePaths.employeesPath}/print/${employeeId}`;
  static employeesPrintListPath = `${SubModulePaths.employeesPath}/print-list`;
  static employeeEditFormPath = (employeeId = ':employeeId') =>
    `${SubModulePaths.employeesPath}/${employeeId}`;

  // ******************************************************************************
  // Job's roster
  // ******************************************************************************
  static rosterPath = `${base}/roster`;

  // ******************************************************************************
  // Attendance report
  // ******************************************************************************
  static attendanceReportPath = `${base}/attendance-report`;
  static attendanceReportPrintSheetPath = `${SubModulePaths.attendanceReportPath}/print-attendance-sheet`;

  // ******************************************************************************
  // Leaves
  // ******************************************************************************
  static leavesPath = `${base}/leaves`;
  static leaveRequestPath = (requestId = ':requestId') =>
    `${SubModulePaths.leavesPath}/${requestId}`;

  // ******************************************************************************
  // Loans and write-offs
  // ******************************************************************************
  static loansPath = `${base}/loans`;
  static loanPath = (loanId = ':loanId') => `${SubModulePaths.loansPath}/${loanId}`;
  static loanWriteOffsPath = `${base}/loan-write-offs`;
  static loanWriteOffPath = (writeOffId = ':writeOffId') =>
    `${SubModulePaths.loanWriteOffsPath}/${writeOffId}`;

  // ******************************************************************************
  // Bonuses
  // ******************************************************************************
  static bonusesPath = `${base}/bonuses`;
  static bonusRunPath = (runId = ':runId') => `${SubModulePaths.bonusesPath}/${runId}`;
  static bonusRunReceiptsPath = (runId = ':runId') =>
    `${SubModulePaths.bonusesPath}/${runId}/receipts`;

  // ******************************************************************************
  // Salary Sheets
  // ******************************************************************************
  static salarySheetsPath = `${base}/salary-sheets`;
  static salarySheetsSalaryReceiptsPath = `${SubModulePaths.salarySheetsPath}/salary-receipts`;
  static salarySheetsBenefitReceiptsPath = `${SubModulePaths.salarySheetsPath}/benefit-receipts`;

  // ******************************************************************************
  // Quality
  // ******************************************************************************
  static skillsMatrixPath = `${base}/skills-matrix`;
  static expiringCompetencesPath = `${base}/expiring-competences`;
  static trainingPath = `${base}/training`;
  static trainingSessionPath = (sessionId = ':sessionId') =>
    `${SubModulePaths.trainingPath}/${sessionId}`;
  static hrDocumentsPath = `${base}/documents`;
  static hrDocumentPath = (documentId = ':documentId') =>
    `${SubModulePaths.hrDocumentsPath}/${documentId}`;
  static hrDocumentRevisionPath = (documentId = ':documentId', revisionId = ':revisionId') =>
    `${SubModulePaths.hrDocumentsPath}/${documentId}/revisions/${revisionId}`;
  static appraisalsPath = `${base}/appraisals`;
  static appraisalPath = (appraisalId = ':appraisalId') =>
    `${SubModulePaths.appraisalsPath}/${appraisalId}`;
  static qmsDashboardPath = `${base}/quality-dashboard`;
  static ncrsPath = `${base}/corrective-actions`;
  static ncrPath = (ncrId = ':ncrId') => `${SubModulePaths.ncrsPath}/${ncrId}`;
  static hrAuditsPath = `${base}/audits`;
  static hrAuditPath = (auditId = ':auditId') => `${SubModulePaths.hrAuditsPath}/${auditId}`;
  static sopRulesPath = `${base}/sop-rules`;
  static sopFindingsPath = `${base}/sop-findings`;

  // ******************************************************************************
  // AI assistant
  // ******************************************************************************
  static aiAssistantPath = `${base}/ai-assistant`;

  // ******************************************************************************
  // Setup
  // ******************************************************************************
  static jobsPath = `${base}/jobs`;
  static leaveTypesPath = `${base}/leave-types`;
  static bonusTypesPath = `${base}/bonus-types`;
  static benefitTypesPath = `${base}/benefit-types`;
  static competenciesPath = `${base}/competencies`;
  static trainingCoursesPath = `${base}/training-courses`;
  static inductionTemplatesPath = `${base}/induction-templates`;
  static appraisalTemplatesPath = `${base}/appraisal-templates`;
  static auditChecklistsPath = `${base}/audit-checklists`;

  // ******************************************************************************
  // Administration
  // ******************************************************************************
  static auditLogsPath = `${base}/audit-logs`;
  static permissionsPath = `${base}/permissions`;
}
