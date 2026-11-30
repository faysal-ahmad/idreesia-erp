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
  // Setup
  // ******************************************************************************
  static jobsPath = `${base}/jobs`;
  static leaveTypesPath = `${base}/leave-types`;
  static bonusTypesPath = `${base}/bonus-types`;
  static benefitTypesPath = `${base}/benefit-types`;

  // ******************************************************************************
  // Administration
  // ******************************************************************************
  static auditLogsPath = `${base}/audit-logs`;
  static permissionsPath = `${base}/permissions`;
}
