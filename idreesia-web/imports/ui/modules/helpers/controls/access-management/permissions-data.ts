import { Permissions as PermissionConstants } from 'meteor/idreesia-common/constants';

interface PermissionNode {
  title: string;
  key: string;
  children?: PermissionNode[];
}

export const AdminPermissionsData: PermissionNode = {
  title: 'Admin',
  key: 'module-admin',
  children: [
    {
      title: 'Users & Groups',
      key: 'module-admin-users-and-groups',
      children: [
        {
          title: 'View Users & Groups',
          key: PermissionConstants.ADMIN_VIEW_USERS_AND_GROUPS,
        },
        {
          title: 'Manage Users & Groups',
          key: PermissionConstants.ADMIN_MANAGE_USERS_AND_GROUPS,
        },
        {
          title: 'View Security Logs',
          key: PermissionConstants.ADMIN_VIEW_SECURITY_LOGS,
        },
      ],
    },
    {
      title: 'Reference Data',
      key: 'module-admin-locations-management',
      children: [
        {
          title: 'Manage Cities & Mehfils',
          key: PermissionConstants.ADMIN_MANAGE_CITIES,
        },
        {
          title: 'Manage People Tags',
          key: PermissionConstants.ADMIN_MANAGE_PEOPLE_TAGS,
        },
        {
          title: 'Manage Free Form Data',
          key: PermissionConstants.ADMIN_MANAGE_FREE_FORM_DATA,
        },
      ],
    },
    {
      title: 'Data Management',
      key: 'module-admin-data-management',
      children: [
        {
          title: 'Manage Deleted People',
          key: PermissionConstants.ADMIN_MANAGE_DELETED_PEOPLE,
        },
        {
          title: 'Manage Duplicate People',
          key: PermissionConstants.ADMIN_MANAGE_DUPLICATE_PEOPLE,
        },
      ],
    },
    {
      title: 'Scheduled Jobs',
      key: 'module-admin-scheduled-jobs',
      children: [
        {
          title: 'Manage Scheduled Jobs',
          key: PermissionConstants.ADMIN_MANAGE_SCHEDULED_JOBS,
        },
      ],
    },
    {
      title: 'Committees',
      key: 'module-admin-committees',
      children: [
        {
          title: 'View Committees Data',
          key: PermissionConstants.ADMIN_VIEW_COMMITTEES,
        },
        {
          title: 'Manage Committees Data',
          key: PermissionConstants.ADMIN_MANAGE_COMMITTEES,
        },
      ],
    },
    {
      title: 'Locations',
      key: 'module-admin-org-locations',
      children: [
        {
          title: 'View Locations',
          key: PermissionConstants.ADMIN_VIEW_ORG_LOCATIONS,
        },
        {
          title: 'Manage Locations',
          key: PermissionConstants.ADMIN_MANAGE_ORG_LOCATIONS,
        },
      ],
    },
    {
      title: 'AI Settings',
      key: 'module-admin-ai-settings',
      children: [
        {
          title: 'View AI Settings',
          key: PermissionConstants.ADMIN_VIEW_AI_SETTINGS,
        },
        {
          title: 'Manage AI Settings',
          key: PermissionConstants.ADMIN_MANAGE_AI_SETTINGS,
        },
      ],
    },
  ],
};

export const HrKarkunsPermissionsData: PermissionNode = {
  title: 'HR - Karkuns',
  key: 'module-hr-karkuns',
  children: [
    {
      title: 'View Audit Logs',
      key: PermissionConstants.HR_KARKUNS_VIEW_AUDIT_LOGS,
    },
    {
      title: 'View HR - Karkuns Permissions',
      key: PermissionConstants.HR_KARKUNS_VIEW_PERMISSIONS,
    },
    {
      title: 'Manage HR - Karkuns Permissions',
      key: PermissionConstants.HR_KARKUNS_MANAGE_PERMISSIONS,
    },
    {
      title: 'Karkuns',
      key: 'module-hr-karkuns-karkuns',
      children: [
        {
          title: 'View Karkuns Data',
          key: PermissionConstants.HR_VIEW_KARKUNS,
        },
        {
          title: 'Manage Karkuns Data',
          key: PermissionConstants.HR_MANAGE_KARKUNS,
        },
      ],
    },
    {
      title: 'Time & Attendance',
      key: 'module-hr-karkuns-time-attendance',
      children: [
        {
          title: 'View Time & Attendance Data',
          key: PermissionConstants.HR_KARKUNS_VIEW_TIME_ATTENDANCE,
        },
      ],
    },
    {
      title: 'Quality',
      key: 'module-hr-karkuns-quality',
      children: [
        {
          title: 'View Quality Records',
          key: PermissionConstants.HR_KARKUNS_VIEW_QMS,
        },
        {
          title: 'Manage Quality Records',
          key: PermissionConstants.HR_KARKUNS_MANAGE_QMS,
        },
        {
          title: 'Approve Documents',
          key: PermissionConstants.HR_KARKUNS_APPROVE_DOCUMENTS,
        },
        {
          title: 'View Restricted NCRs',
          key: PermissionConstants.HR_KARKUNS_VIEW_RESTRICTED_CAPA,
        },
      ],
    },
    {
      title: 'AI Assistant',
      key: 'module-hr-karkuns-ai',
      children: [
        {
          title: 'Use AI Assistant',
          key: PermissionConstants.HR_KARKUNS_USE_AI_ASSISTANT,
        },
      ],
    },
    {
      title: 'Setup Data',
      key: 'module-hr-karkuns-setup-data',
      children: [
        {
          title: 'View Setup Data',
          key: PermissionConstants.HR_VIEW_KARKUNS_SETUP_DATA,
        },
        {
          title: 'Manage Setup Data',
          key: PermissionConstants.HR_MANAGE_KARKUNS_SETUP_DATA,
        },
      ],
    },
  ],
};

export const MehfilCoordinationPermissionsData: PermissionNode = {
  title: 'Mehfil Coordination',
  key: 'module-mehfil-coordination',
  children: [
    {
      title: 'Karkuns',
      key: 'module-mehfil-coordination-karkuns',
      children: [
        {
          title: 'View Karkuns',
          key: PermissionConstants.MEHFIL_COORDINATION_VIEW_KARKUNS,
        },
        {
          title: 'Manage Karkuns',
          key: PermissionConstants.MEHFIL_COORDINATION_MANAGE_KARKUNS,
        },
      ],
    },
    {
      title: 'Visits',
      key: 'module-mehfil-coordination-visits',
      children: [
        {
          title: 'View Visits',
          key: PermissionConstants.MEHFIL_COORDINATION_VIEW_VISITS,
        },
        {
          title: 'Manage Visits',
          key: PermissionConstants.MEHFIL_COORDINATION_MANAGE_VISITS,
        },
      ],
    },
    {
      title: 'Setup Data',
      key: 'module-mehfil-coordination-setup-data',
      children: [
        {
          title: 'View Setup Data',
          key: PermissionConstants.MEHFIL_COORDINATION_VIEW_SETUP_DATA,
        },
        {
          title: 'Manage Setup Data',
          key: PermissionConstants.MEHFIL_COORDINATION_MANAGE_SETUP_DATA,
        },
      ],
    },
    {
      title: 'Administration',
      key: 'module-mehfil-coordination-administration',
      children: [
        {
          title: 'View Mehfil Coordination Permissions',
          key: PermissionConstants.MEHFIL_COORDINATION_VIEW_PERMISSIONS,
        },
        {
          title: 'Manage Mehfil Coordination Permissions',
          key: PermissionConstants.MEHFIL_COORDINATION_MANAGE_PERMISSIONS,
        },
      ],
    },
  ],
};

export const HrEmployeesPermissionsData: PermissionNode = {
  title: 'HR - Employees',
  key: 'module-hr-employees',
  children: [
    {
      title: 'View Audit Logs',
      key: PermissionConstants.HR_EMPLOYEES_VIEW_AUDIT_LOGS,
    },
    {
      title: 'View HR - Employees Permissions',
      key: PermissionConstants.HR_EMPLOYEES_VIEW_PERMISSIONS,
    },
    {
      title: 'Manage HR - Employees Permissions',
      key: PermissionConstants.HR_EMPLOYEES_MANAGE_PERMISSIONS,
    },
    {
      title: 'Employees',
      key: 'module-hr-employees-employees',
      children: [
        {
          title: 'View Employees Data',
          key: PermissionConstants.HR_VIEW_EMPLOYEES,
        },
        {
          title: 'Manage Employees Data',
          key: PermissionConstants.HR_MANAGE_EMPLOYEES,
        },
      ],
    },
    {
      title: 'Setup Data',
      key: 'module-hr-employees-setup-data',
      children: [
        {
          title: 'View Setup Data',
          key: PermissionConstants.HR_VIEW_EMPLOYEES_SETUP_DATA,
        },
        {
          title: 'Manage Setup Data',
          key: PermissionConstants.HR_MANAGE_EMPLOYEES_SETUP_DATA,
        },
      ],
    },
    {
      title: 'Time & Attendance',
      key: 'module-hr-employees-time-attendance',
      children: [
        {
          title: 'View Time & Attendance Data',
          key: PermissionConstants.HR_VIEW_TIME_ATTENDANCE,
        },
        {
          title: 'Manage Leaves',
          key: PermissionConstants.HR_MANAGE_LEAVES,
        },
        {
          title: 'Approve Leaves',
          key: PermissionConstants.HR_APPROVE_LEAVES,
        },
      ],
    },
    {
      title: 'Payroll',
      key: 'module-hr-employees-payroll',
      children: [
        {
          title: 'View Payroll',
          key: PermissionConstants.HR_VIEW_PAYROLL,
        },
        {
          title: 'Manage Payroll',
          key: PermissionConstants.HR_MANAGE_PAYROLL,
        },
        {
          title: 'Approve Loans',
          key: PermissionConstants.HR_APPROVE_LOANS,
        },
        {
          title: 'Approve Loan Write-offs',
          key: PermissionConstants.HR_APPROVE_LOAN_WRITE_OFFS,
        },
        {
          title: 'Approve Bonuses',
          key: PermissionConstants.HR_APPROVE_BONUSES,
        },
      ],
    },
    {
      title: 'Quality',
      key: 'module-hr-employees-quality',
      children: [
        {
          title: 'View Quality Records',
          key: PermissionConstants.HR_VIEW_QMS,
        },
        {
          title: 'Manage Quality Records',
          key: PermissionConstants.HR_MANAGE_QMS,
        },
        {
          title: 'Approve Documents',
          key: PermissionConstants.HR_APPROVE_DOCUMENTS,
        },
        {
          title: 'Review Appraisals',
          key: PermissionConstants.HR_REVIEW_APPRAISALS,
        },
        {
          title: 'View Restricted NCRs',
          key: PermissionConstants.HR_VIEW_RESTRICTED_CAPA,
        },
        {
          title: 'Manage Disciplinary Records',
          key: PermissionConstants.HR_MANAGE_DISCIPLINARY,
        },
      ],
    },
    {
      title: 'AI Assistant',
      key: 'module-hr-employees-ai',
      children: [
        {
          title: 'Use AI Assistant',
          key: PermissionConstants.HR_USE_AI_ASSISTANT,
        },
      ],
    },
  ],
};

export const SecurityPermissionsData: PermissionNode = {
  title: 'Security',
  key: 'module-security',
  children: [
    {
      title: 'Events',
      key: 'module-security-events',
      children: [
        {
          title: 'View Events',
          key: PermissionConstants.SECURITY_VIEW_EVENTS,
        },
        {
          title: 'Manage Events',
          key: PermissionConstants.SECURITY_MANAGE_EVENTS,
        },
      ],
    },
    {
      title: 'Visitor Registration',
      key: 'module-security-visitor-registration',
      children: [
        {
          title: 'View Visitors',
          key: PermissionConstants.SECURITY_VIEW_VISITORS,
        },
        {
          title: 'Create Visitors',
          key: PermissionConstants.SECURITY_CREATE_VISITORS,
        },
        {
          title: 'Edit Visitors',
          key: PermissionConstants.SECURITY_EDIT_VISITORS,
        },
        {
          title: 'Delete Visitors',
          key: PermissionConstants.SECURITY_DELETE_VISITORS,
        },
        {
          title: 'Add Night Stay',
          key: PermissionConstants.SECURITY_ADD_NIGHT_STAY,
        },
        {
          title: 'Issue Parking Card',
          key: PermissionConstants.SECURITY_ISSUE_PARKING_CARD,
        },
        {
          title: 'Issue Baggage Card',
          key: PermissionConstants.SECURITY_ISSUE_BAGGAGE_CARD,
        },
      ],
    },
    {
      title: 'Security Reports',
      key: 'module-security-security-reports',
      children: [
        {
          title: 'View Visitor Report',
          key: PermissionConstants.SECURITY_VIEW_VISITOR_REPORT,
        },
        {
          title: 'View Baggage Report',
          key: PermissionConstants.SECURITY_VIEW_BAGGAGE_REPORT,
        },
        {
          title: 'View Parking Report',
          key: PermissionConstants.SECURITY_VIEW_PARKING_REPORT,
        },
      ],
    },
    {
      title: 'Security Cards',
      key: 'module-security-security-cards',
      children: [
        {
          title: 'View Security Cards',
          key: PermissionConstants.SECURITY_VIEW_CARDS,
        },
        {
          title: 'Manage Security Cards',
          key: PermissionConstants.SECURITY_MANAGE_CARDS,
        },
      ],
    },
    {
      title: 'Security Server',
      key: 'module-security-security-server',
      children: [
        {
          title: 'View Security Server Data',
          key: PermissionConstants.SECURITY_VIEW_SECURITY_SERVER_DATA,
        },
        {
          title: 'Manage Security Server Data',
          key: PermissionConstants.SECURITY_MANAGE_SECURITY_SERVER_DATA,
        },
        {
          title: 'Sync Security Server Data (service account)',
          key: PermissionConstants.SECURITY_SYNC_SECURITY_SERVER_DATA,
        },
      ],
    },
    {
      title: 'Incidents',
      key: 'module-security-incidents',
      children: [
        {
          title: 'Report Incidents',
          key: PermissionConstants.SECURITY_REPORT_INCIDENTS,
        },
        {
          title: 'View Incidents',
          key: PermissionConstants.SECURITY_VIEW_INCIDENTS,
        },
        {
          title: 'Manage Incidents',
          key: PermissionConstants.SECURITY_MANAGE_INCIDENTS,
        },
        {
          title: 'View Restricted Incidents',
          key: PermissionConstants.SECURITY_VIEW_RESTRICTED_INCIDENTS,
        },
      ],
    },
    {
      title: 'Ban / Watch List',
      key: 'module-security-restrictions',
      children: [
        {
          title: 'View Ban / Watch List',
          key: PermissionConstants.SECURITY_VIEW_RESTRICTIONS,
        },
        {
          title: 'Manage Ban / Watch List',
          key: PermissionConstants.SECURITY_MANAGE_RESTRICTIONS,
        },
      ],
    },
    {
      title: 'Lost & Found',
      key: 'module-security-lost-found',
      children: [
        {
          title: 'Manage Lost & Found',
          key: PermissionConstants.SECURITY_MANAGE_LOST_FOUND,
        },
      ],
    },
    {
      title: 'Risks, Inspections & Drills',
      key: 'module-security-qms',
      children: [
        {
          title: 'View Risks, Inspections & Drills',
          key: PermissionConstants.SECURITY_VIEW_QMS,
        },
        {
          title: 'Manage Risks',
          key: PermissionConstants.SECURITY_MANAGE_RISKS,
        },
        {
          title: 'Manage Inspections & Drills',
          key: PermissionConstants.SECURITY_MANAGE_INSPECTIONS,
        },
      ],
    },
    {
      title: 'AI Assistant',
      key: 'module-security-ai',
      children: [
        {
          title: 'Use AI Assistant',
          key: PermissionConstants.SECURITY_USE_AI_ASSISTANT,
        },
      ],
    },
    {
      title: 'Setup',
      key: 'module-security-setup',
      children: [
        {
          title: 'Manage Setup Data',
          key: PermissionConstants.SECURITY_MANAGE_SETUP_DATA,
        },
      ],
    },
    {
      title: 'Administration',
      key: 'module-security-administration',
      children: [
        {
          title: 'View Security Permissions',
          key: PermissionConstants.SECURITY_VIEW_PERMISSIONS,
        },
        {
          title: 'Manage Security Permissions',
          key: PermissionConstants.SECURITY_MANAGE_PERMISSIONS,
        },
        {
          title: 'View Audit Logs',
          key: PermissionConstants.SECURITY_VIEW_AUDIT_LOGS,
        },
      ],
    },
  ],
};

export const CorrespondencePermissionsData: PermissionNode = {
  title: 'Correspondence',
  key: 'module-correspondence',
  children: [
    {
      title: 'Conversations',
      key: 'module-correspondence-conversations',
      children: [
        {
          title: 'View Conversations',
          key: PermissionConstants.CORRESPONDENCE_VIEW_CONVERSATIONS,
        },
        {
          title: 'Correspond with Callers',
          key: PermissionConstants.CORRESPONDENCE_CORRESPOND_WITH_CALLERS,
        },
        {
          title: 'Log Letters',
          key: PermissionConstants.CORRESPONDENCE_TRANSCRIBE_LETTERS,
        },
        {
          title: 'Respond to Conversations',
          key: PermissionConstants.CORRESPONDENCE_RESPOND_TO_CONVERSATIONS,
        },
        {
          title: 'Follow Up',
          key: PermissionConstants.CORRESPONDENCE_FOLLOW_UP,
        },
      ],
    },
    {
      title: 'Pegham Tokens',
      key: 'module-correspondence-pegham-tokens',
      children: [
        {
          title: 'View Pegham Tokens',
          key: PermissionConstants.CORRESPONDENCE_VIEW_PEGHAM_TOKENS,
        },
        {
          title: 'Manage Pegham Tokens',
          key: PermissionConstants.CORRESPONDENCE_MANAGE_PEGHAM_TOKENS,
        },
      ],
    },
    {
      title: 'AI Assistant',
      key: 'module-correspondence-ai',
      children: [
        {
          title: 'Use AI Assistant',
          key: PermissionConstants.CORRESPONDENCE_USE_AI_ASSISTANT,
        },
      ],
    },
    {
      title: 'Setup',
      key: 'module-correspondence-setup',
      children: [
        {
          title: 'View Setup Data',
          key: PermissionConstants.CORRESPONDENCE_VIEW_SETUP_DATA,
        },
        {
          title: 'Manage Setup Data',
          key: PermissionConstants.CORRESPONDENCE_MANAGE_SETUP_DATA,
        },
      ],
    },
    {
      title: 'Administration',
      key: 'module-correspondence-administration',
      children: [
        {
          title: 'View Correspondence Permissions',
          key: PermissionConstants.CORRESPONDENCE_VIEW_PERMISSIONS,
        },
        {
          title: 'Manage Correspondence Permissions',
          key: PermissionConstants.CORRESPONDENCE_MANAGE_PERMISSIONS,
        },
      ],
    },
  ],
};

export const StoresPermissionsData: PermissionNode = {
  title: 'Stores',
  key: 'module-stores',
  children: [
    {
      title: 'Manage Physical Stores',
      key: PermissionConstants.IN_MANAGE_PHYSICAL_STORES,
    },
    {
      title: 'Manage Physical Store Permissions',
      key: PermissionConstants.IN_MANAGE_PHYSICAL_STORE_PERMISSIONS,
    },
  ],
};

const purchasingLeaf = (title: string, key: string): PermissionNode => ({
  title,
  key,
});

export const PurchasingPermissionsData: PermissionNode = {
  title: 'Purchasing',
  key: 'module-purchasing',
  children: [
    {
      title: 'Setup',
      key: 'module-purchasing-setup',
      children: [
        purchasingLeaf('View Vendors', PermissionConstants.PURCHASING_VIEW_VENDORS),
        purchasingLeaf('Manage Vendors', PermissionConstants.PURCHASING_MANAGE_VENDORS),
        purchasingLeaf('Manage Catalog', PermissionConstants.PURCHASING_MANAGE_CATALOG),
        purchasingLeaf('Manage Petty Cash Funds and Expense Heads', PermissionConstants.PURCHASING_MANAGE_PETTY_CASH_FUNDS),
      ],
    },
    {
      title: 'Requisitions',
      key: 'module-purchasing-requisitions',
      children: [
        purchasingLeaf('View Requisitions', PermissionConstants.PURCHASING_VIEW_REQUISITIONS),
        purchasingLeaf('Manage Requisitions', PermissionConstants.PURCHASING_MANAGE_REQUISITIONS),
        purchasingLeaf('Approve Requisitions', PermissionConstants.PURCHASING_APPROVE_REQUISITIONS),
      ],
    },
    {
      title: 'Projects',
      key: 'module-purchasing-projects',
      children: [
        purchasingLeaf('View Projects', PermissionConstants.PURCHASING_VIEW_PROJECTS),
        purchasingLeaf('Manage Projects', PermissionConstants.PURCHASING_MANAGE_PROJECTS),
      ],
    },
    {
      title: 'Purchase Orders',
      key: 'module-purchasing-orders',
      children: [
        purchasingLeaf('View Orders', PermissionConstants.PURCHASING_VIEW_ORDERS),
        purchasingLeaf('Manage Orders and Quotes', PermissionConstants.PURCHASING_MANAGE_ORDERS),
        purchasingLeaf('Approve Orders', PermissionConstants.PURCHASING_APPROVE_ORDERS),
      ],
    },
    {
      title: 'Goods Receipts',
      key: 'module-purchasing-receipts',
      children: [
        purchasingLeaf('View Receipts', PermissionConstants.PURCHASING_VIEW_RECEIPTS),
        purchasingLeaf('Manage Receipts', PermissionConstants.PURCHASING_MANAGE_RECEIPTS),
      ],
    },
    {
      title: 'Invoices and Payments',
      key: 'module-purchasing-finance',
      children: [
        purchasingLeaf('View Invoices', PermissionConstants.PURCHASING_VIEW_INVOICES),
        purchasingLeaf('Manage Invoices', PermissionConstants.PURCHASING_MANAGE_INVOICES),
        purchasingLeaf('View Payments', PermissionConstants.PURCHASING_VIEW_PAYMENTS),
        purchasingLeaf('Manage Payments', PermissionConstants.PURCHASING_MANAGE_PAYMENTS),
      ],
    },
    {
      title: 'Petty Cash',
      key: 'module-purchasing-petty-cash',
      children: [
        purchasingLeaf('View Petty Cash', PermissionConstants.PURCHASING_VIEW_PETTY_CASH),
        purchasingLeaf('Manage Petty Cash Vouchers', PermissionConstants.PURCHASING_MANAGE_PETTY_CASH_VOUCHERS),
        purchasingLeaf('Approve Petty Cash Vouchers', PermissionConstants.PURCHASING_APPROVE_PETTY_CASH_VOUCHERS),
        purchasingLeaf('Approve Petty Cash Replenishments', PermissionConstants.PURCHASING_APPROVE_PETTY_CASH_REPLENISHMENTS),
      ],
    },
    {
      title: 'Reports',
      key: 'module-purchasing-reports',
      children: [
        purchasingLeaf('View Reports', PermissionConstants.PURCHASING_VIEW_REPORTS),
      ],
    },
    {
      title: 'Administration',
      key: 'module-purchasing-administration',
      children: [
        purchasingLeaf('View Audit Logs', PermissionConstants.PURCHASING_VIEW_AUDIT_LOGS),
        purchasingLeaf('View Purchasing Permissions', PermissionConstants.PURCHASING_VIEW_PERMISSIONS),
        purchasingLeaf('Manage Purchasing Permissions', PermissionConstants.PURCHASING_MANAGE_PERMISSIONS),
      ],
    },
  ],
};
