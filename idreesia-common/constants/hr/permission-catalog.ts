import Permissions from '../permissions';

export interface HrPermissionInfo {
  /** The permission string, e.g. "hr-karkuns-view". */
  key: string;
  name: string;
  description: string;
}

export interface HrPermissionGroup {
  featureKey: string;
  featureName: string;
  permissions: HrPermissionInfo[];
}

/*
 * The permissions of the two HR modules, grouped as each module's
 * Permissions page shows them. Keep them in step with
 * `HrKarkunsPermissionsData` and `HrEmployeesPermissionsData` in the Admin
 * permission picker.
 */

export const HrKarkunsPermissionCatalog: HrPermissionGroup[] = [
  {
    featureKey: 'karkuns',
    featureName: 'Karkuns',
    permissions: [
      { key: Permissions.HR_VIEW_KARKUNS, name: 'View Karkuns', description: 'See karkuns' },
      { key: Permissions.HR_MANAGE_KARKUNS, name: 'Manage Karkuns', description: 'Add, edit and manage karkuns, and change a day on the duty roster' },
    ],
  },
  {
    featureKey: 'time-attendance',
    featureName: 'Time & Attendance',
    permissions: [
      { key: Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE, name: 'View Time & Attendance Data', description: "See the duty roster, the attendance report and karkuns' attendance" },
    ],
  },
  {
    featureKey: 'quality',
    featureName: 'Quality',
    permissions: [
      { key: Permissions.HR_KARKUNS_VIEW_QMS, name: 'View Quality Records', description: "See karkuns' competence records, the skills matrix, expiring competences, training, documents and their acknowledgements, inductions, corrective actions (NCRs, except restricted ones), duty readiness audits, the quality dashboard and service records" },
      { key: Permissions.HR_KARKUNS_MANAGE_QMS, name: 'Manage Quality Records', description: "Record and verify karkuns' competences, run training sessions and inductions, maintain documents and their revisions and record acknowledgements, work NCRs and their corrective actions, and run duty readiness audits" },
      { key: Permissions.HR_KARKUNS_APPROVE_DOCUMENTS, name: 'Approve Documents', description: 'Approve or return submitted karkun document revisions' },
      { key: Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA, name: 'View Restricted NCRs', description: 'See karkun NCRs marked restricted, such as conduct concerns, and restrict one. Without it they are hidden everywhere' },
    ],
  },
  {
    featureKey: 'ai',
    featureName: 'AI Assistant',
    permissions: [
      { key: Permissions.HR_KARKUNS_USE_AI_ASSISTANT, name: 'Use AI Assistant', description: 'Ask the AI assistant questions about karkun data. It only sees the data the user\'s other HR - Karkuns permissions allow. Also translate text in the Transcribe tool' },
    ],
  },
  {
    featureKey: 'setupData',
    featureName: 'Setup Data',
    permissions: [
      { key: Permissions.HR_VIEW_KARKUNS_SETUP_DATA, name: 'View Setup Data', description: 'See duties, their shifts and locations, teams, competencies, training courses, induction templates, audit checklists and the module settings' },
      { key: Permissions.HR_MANAGE_KARKUNS_SETUP_DATA, name: 'Manage Setup Data', description: 'Everything in View Setup Data, plus add, edit and remove setup data and change the module settings' },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.HR_KARKUNS_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.HR_KARKUNS_VIEW_PERMISSIONS, name: 'View Permissions', description: 'See who holds each HR - Karkuns permission, and the user groups and their members' },
      { key: Permissions.HR_KARKUNS_MANAGE_PERMISSIONS, name: 'Manage Permissions', description: 'Everything in View Permissions, plus add or remove users, groups and committees, and manage the user groups' },
    ],
  },
];

export const HrEmployeesPermissionCatalog: HrPermissionGroup[] = [
  {
    featureKey: 'employees',
    featureName: 'Employees',
    permissions: [
      { key: Permissions.HR_VIEW_EMPLOYEES, name: 'View Employees', description: 'See employees' },
      { key: Permissions.HR_MANAGE_EMPLOYEES, name: 'Manage Employees', description: 'Add, edit and manage employees' },
    ],
  },
  {
    featureKey: 'time-attendance',
    featureName: 'Time & Attendance',
    permissions: [
      { key: Permissions.HR_VIEW_TIME_ATTENDANCE, name: 'View Time & Attendance Data', description: 'See the job roster, the attendance report, and leave requests and balances' },
      { key: Permissions.HR_MANAGE_LEAVES, name: 'Manage Leaves', description: 'Enter and cancel leave requests, record whom HR checked with, and adjust balances' },
      { key: Permissions.HR_APPROVE_LEAVES, name: 'Approve Leaves', description: 'Approve or reject leave requests' },
    ],
  },
  {
    featureKey: 'payroll',
    featureName: 'Payroll',
    permissions: [
      { key: Permissions.HR_VIEW_PAYROLL, name: 'View Payroll', description: 'See loans, salary advances, their repayments and write-offs, bonus runs and the bonuses in them, and salary sheets' },
      { key: Permissions.HR_MANAGE_PAYROLL, name: 'Manage Payroll', description: 'Request, disburse, reschedule and record repayments of loans and salary advances, request write-offs, create bonus runs, adjust them, submit or withdraw them for approval, mark them paid and cancel them, and create and edit salary sheet rows' },
      { key: Permissions.HR_APPROVE_LOANS, name: 'Approve Loans', description: 'Approve or reject loans and salary advances' },
      { key: Permissions.HR_APPROVE_LOAN_WRITE_OFFS, name: 'Approve Loan Write-offs', description: 'Approve or reject loan write-offs' },
      { key: Permissions.HR_APPROVE_BONUSES, name: 'Approve Bonuses', description: 'Approve or return submitted bonus runs' },
    ],
  },
  {
    featureKey: 'quality',
    featureName: 'Quality',
    permissions: [
      { key: Permissions.HR_VIEW_QMS, name: 'View Quality Records', description: 'See competence records, the skills matrix, expiring competences, training, documents, inductions, appraisals, corrective actions (except restricted ones), audits and the quality dashboard' },
      { key: Permissions.HR_MANAGE_QMS, name: 'Manage Quality Records', description: 'Record and verify competences, run training sessions and inductions, maintain controlled documents and their revisions, create appraisals, work NCRs and their corrective actions, and run internal HR audits' },
      { key: Permissions.HR_APPROVE_DOCUMENTS, name: 'Approve Documents', description: 'Approve or return submitted document revisions' },
      { key: Permissions.HR_REVIEW_APPRAISALS, name: 'Review Appraisals', description: 'Review submitted appraisals, return them, and close them' },
      { key: Permissions.HR_VIEW_RESTRICTED_CAPA, name: 'View Restricted NCRs', description: 'See NCRs marked restricted, such as grievances. Without it they are hidden everywhere' },
      { key: Permissions.HR_MANAGE_DISCIPLINARY, name: 'Manage Disciplinary Records', description: 'See and record warnings, show cause notices and suspensions. View Quality alone does not show them' },
    ],
  },
  {
    featureKey: 'ai',
    featureName: 'AI Assistant',
    permissions: [
      { key: Permissions.HR_USE_AI_ASSISTANT, name: 'Use AI Assistant', description: 'Ask the AI assistant questions about HR data and have it draft SOPs and NCRs. It only sees the data the user\'s other HR - Employees permissions allow. Also translate text in the Transcribe tool' },
    ],
  },
  {
    featureKey: 'setupData',
    featureName: 'Setup Data',
    permissions: [
      { key: Permissions.HR_VIEW_EMPLOYEES_SETUP_DATA, name: 'View Setup Data', description: 'See jobs, leave, bonus and benefit types, competencies, training courses, induction and appraisal templates, audit checklists and the module settings' },
      { key: Permissions.HR_MANAGE_EMPLOYEES_SETUP_DATA, name: 'Manage Setup Data', description: 'Everything in View Setup Data, plus add, edit and remove setup data and change the module settings' },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.HR_EMPLOYEES_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.HR_EMPLOYEES_VIEW_PERMISSIONS, name: 'View Permissions', description: 'See who holds each HR - Employees permission, and the user groups and their members' },
      { key: Permissions.HR_EMPLOYEES_MANAGE_PERMISSIONS, name: 'Manage Permissions', description: 'Everything in View Permissions, plus add or remove users, groups and committees, and manage the user groups' },
    ],
  },
];
