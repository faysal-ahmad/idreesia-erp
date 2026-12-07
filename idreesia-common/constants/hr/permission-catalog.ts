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
      { key: Permissions.HR_VIEW_KARKUNS, name: 'View Karkuns', description: 'See karkuns, their duties and attendance' },
      { key: Permissions.HR_MANAGE_KARKUNS, name: 'Manage Karkuns', description: 'Add, edit and manage karkuns' },
      { key: Permissions.HR_MANAGE_KARKUNS_SETUP_DATA, name: 'Manage Karkuns Setup Data', description: 'Manage duties, shifts, teams and other karkun setup data' },
    ],
  },
  {
    featureKey: 'quality',
    featureName: 'Quality',
    permissions: [
      { key: Permissions.HR_KARKUNS_VIEW_QMS, name: 'View Quality Records', description: "See karkuns' competence records, the skills matrix, expiring competences, training, documents and their acknowledgements, inductions, corrective actions (NCRs), duty readiness audits, the quality dashboard and service records" },
      { key: Permissions.HR_KARKUNS_MANAGE_COMPETENCE, name: 'Manage Competence', description: "Record, renew, verify and remove karkuns' competences and their evidence" },
      { key: Permissions.HR_KARKUNS_MANAGE_TRAINING, name: 'Manage Training', description: 'Plan, complete and cancel karkun training sessions, record attendance and results, and start, complete and cancel karkun inductions' },
      { key: Permissions.HR_KARKUNS_MANAGE_DOCUMENTS, name: 'Manage Documents', description: 'Create karkun documents and their revisions, submit revisions, set who they apply to and record acknowledgements' },
      { key: Permissions.HR_KARKUNS_APPROVE_DOCUMENTS, name: 'Approve Documents', description: 'Approve or return submitted karkun document revisions' },
      { key: Permissions.HR_KARKUNS_MANAGE_CAPA, name: 'Manage Corrective Actions and Audits', description: 'Raise and work karkun NCRs and their corrective actions, and plan and carry out duty readiness audits' },
      { key: Permissions.HR_KARKUNS_VIEW_RESTRICTED_CAPA, name: 'View Restricted NCRs', description: 'See karkun NCRs marked restricted, such as conduct concerns, and restrict one. Without it they are hidden everywhere' },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.HR_KARKUNS_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.HR_KARKUNS_MANAGE_PERMISSIONS, name: 'Manage Permissions', description: 'See who holds each HR - Karkuns permission, and add or remove users and groups' },
    ],
  },
];

export const HrEmployeesPermissionCatalog: HrPermissionGroup[] = [
  {
    featureKey: 'employees',
    featureName: 'Employees',
    permissions: [
      { key: Permissions.HR_VIEW_EMPLOYEES, name: 'View Employees', description: 'See employees and salary sheets' },
      { key: Permissions.HR_MANAGE_EMPLOYEES, name: 'Manage Employees', description: 'Add, edit and manage employees and salary sheets' },
      { key: Permissions.HR_MANAGE_EMPLOYEES_SETUP_DATA, name: 'Manage Employees Setup Data', description: 'Manage jobs, shifts, leave types and other employee setup data' },
    ],
  },
  {
    featureKey: 'leaves',
    featureName: 'Leaves',
    permissions: [
      { key: Permissions.HR_VIEW_LEAVES, name: 'View Leaves', description: 'See leave requests and balances' },
      { key: Permissions.HR_MANAGE_LEAVES, name: 'Manage Leaves', description: 'Enter and cancel leave requests, record whom HR checked with, and adjust balances' },
      { key: Permissions.HR_APPROVE_LEAVES, name: 'Approve Leaves', description: 'Approve or reject leave requests' },
    ],
  },
  {
    featureKey: 'loans',
    featureName: 'Loans',
    permissions: [
      { key: Permissions.HR_VIEW_LOANS, name: 'View Loans', description: 'See loans, salary advances, their repayments and write-offs' },
      { key: Permissions.HR_MANAGE_LOANS, name: 'Manage Loans', description: 'Request, disburse, reschedule and record repayments of loans and salary advances, and request write-offs' },
      { key: Permissions.HR_APPROVE_LOANS, name: 'Approve Loans', description: 'Approve or reject loans and salary advances' },
      { key: Permissions.HR_APPROVE_LOAN_WRITE_OFFS, name: 'Approve Loan Write-offs', description: 'Approve or reject loan write-offs' },
    ],
  },
  {
    featureKey: 'bonuses',
    featureName: 'Bonuses',
    permissions: [
      { key: Permissions.HR_VIEW_BONUSES, name: 'View Bonuses', description: 'See bonus runs and the bonuses in them' },
      { key: Permissions.HR_MANAGE_BONUSES, name: 'Manage Bonuses', description: 'Create bonus runs, adjust them before approval, mark them paid and cancel them' },
      { key: Permissions.HR_APPROVE_BONUSES, name: 'Approve Bonuses', description: 'Approve bonus runs' },
    ],
  },
  {
    featureKey: 'quality',
    featureName: 'Quality',
    permissions: [
      { key: Permissions.HR_VIEW_QMS, name: 'View Quality Records', description: 'See competence records, the skills matrix, expiring competences, training, documents, inductions, appraisals, corrective actions (except restricted ones), audits and the quality dashboard' },
      { key: Permissions.HR_MANAGE_COMPETENCE, name: 'Manage Competence', description: "Record, renew, verify and remove employees' competences and their evidence" },
      { key: Permissions.HR_MANAGE_TRAINING, name: 'Manage Training', description: 'Plan, complete and cancel training sessions, record attendance and results, and complete induction checklists' },
      { key: Permissions.HR_MANAGE_DOCUMENTS, name: 'Manage Documents', description: 'Create controlled documents and their revisions, submit revisions, set who they apply to and record acknowledgements' },
      { key: Permissions.HR_APPROVE_DOCUMENTS, name: 'Approve Documents', description: 'Approve or return submitted document revisions' },
      { key: Permissions.HR_MANAGE_APPRAISALS, name: 'Manage Appraisals', description: 'Create and rate appraisals, submit them, record the employee\'s acknowledgement and cancel them' },
      { key: Permissions.HR_REVIEW_APPRAISALS, name: 'Review Appraisals', description: 'Review submitted appraisals, return them, and close them' },
      { key: Permissions.HR_MANAGE_CAPA, name: 'Manage Corrective Actions and Audits', description: 'Raise and work nonconformances (NCRs) and their corrective actions, and plan and run internal HR audits' },
      { key: Permissions.HR_VIEW_RESTRICTED_CAPA, name: 'View Restricted NCRs', description: 'See NCRs marked restricted, such as grievances. Without it they are hidden everywhere' },
      { key: Permissions.HR_MANAGE_DISCIPLINARY, name: 'Manage Disciplinary Records', description: 'See and record warnings, show cause notices and suspensions. View Quality alone does not show them' },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.HR_EMPLOYEES_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.HR_EMPLOYEES_MANAGE_PERMISSIONS, name: 'Manage Permissions', description: 'See who holds each HR - Employees permission, and add or remove users and groups' },
    ],
  },
];
