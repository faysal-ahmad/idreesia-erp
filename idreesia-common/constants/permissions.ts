const Permissions = {
  // ****************************************************************************************
  // Admin Module
  // ****************************************************************************************
  ADMIN_VIEW_USERS_AND_GROUPS: 'admin-view-users-and-groups',
  ADMIN_MANAGE_USERS_AND_GROUPS: 'admin-manage-users-and-groups',

  ADMIN_MANAGE_CITIES: 'admin-manage-cities',
  ADMIN_MANAGE_PEOPLE_TAGS: 'admin-manage-people-tags',
  ADMIN_MANAGE_FREE_FORM_DATA: 'admin-manage-free-form-data',

  ADMIN_MANAGE_SCHEDULED_JOBS: 'admin-manage-scheduled-jobs',
  ADMIN_MANAGE_DELETED_PEOPLE: 'admin-manage-deleted-people',
  ADMIN_MANAGE_DUPLICATE_PEOPLE: 'admin-manage-duplicate-people',
  ADMIN_VIEW_SECURITY_LOGS: 'admin-view-security-logs',

  ADMIN_VIEW_COMMITTEES: 'admin-view-committees',
  ADMIN_MANAGE_COMMITTEES: 'admin-manage-committees',

  ADMIN_VIEW_ORG_LOCATIONS: 'admin-view-org-locations',
  ADMIN_MANAGE_ORG_LOCATIONS: 'admin-manage-org-locations',

  ADMIN_VIEW_AI_SETTINGS: 'admin-view-ai-settings',
  ADMIN_MANAGE_AI_SETTINGS: 'admin-manage-ai-settings',


  // ****************************************************************************************
  // HR - Karkuns Module
  // ****************************************************************************************
  HR_VIEW_KARKUNS: 'hr-karkuns-view',
  HR_MANAGE_KARKUNS: 'hr-karkuns-manage',
  HR_VIEW_KARKUNS_SETUP_DATA: 'hr-karkuns-view-setup-data',
  HR_MANAGE_KARKUNS_SETUP_DATA: 'hr-karkuns-manage-setup-data',
  HR_KARKUNS_VIEW_TIME_ATTENDANCE: 'hr-karkuns-view-time-attendance',
  HR_KARKUNS_VIEW_AUDIT_LOGS: 'hr-karkuns-view-audit-logs',
  HR_KARKUNS_VIEW_PERMISSIONS: 'hr-karkuns-view-permissions',
  HR_KARKUNS_MANAGE_PERMISSIONS: 'hr-karkuns-manage-permissions',
  HR_KARKUNS_VIEW_QMS: 'hr-karkuns-view-qms',
  HR_KARKUNS_MANAGE_QMS: 'hr-karkuns-manage-qms',
  HR_KARKUNS_APPROVE_DOCUMENTS: 'hr-karkuns-approve-documents',
  HR_KARKUNS_VIEW_RESTRICTED_CAPA: 'hr-karkuns-view-restricted-capa',
  HR_KARKUNS_USE_AI_ASSISTANT: 'hr-karkuns-use-ai-assistant',

  // ****************************************************************************************
  // Mehfil Coordination Module
  // ****************************************************************************************
  MEHFIL_COORDINATION_VIEW_KARKUNS: 'mehfil-coordination-view-karkuns',
  MEHFIL_COORDINATION_MANAGE_KARKUNS: 'mehfil-coordination-manage-karkuns',
  MEHFIL_COORDINATION_VIEW_VISITS: 'mehfil-coordination-view-visits',
  MEHFIL_COORDINATION_MANAGE_VISITS: 'mehfil-coordination-manage-visits',
  MEHFIL_COORDINATION_VIEW_SETUP_DATA: 'mehfil-coordination-view-setup-data',
  MEHFIL_COORDINATION_MANAGE_SETUP_DATA: 'mehfil-coordination-manage-setup-data',
  MEHFIL_COORDINATION_VIEW_PERMISSIONS: 'mehfil-coordination-view-permissions',
  MEHFIL_COORDINATION_MANAGE_PERMISSIONS: 'mehfil-coordination-manage-permissions',

  // ****************************************************************************************
  // HR - Employees Module
  // ****************************************************************************************
  HR_VIEW_EMPLOYEES: 'hr-employees-view',
  HR_MANAGE_EMPLOYEES: 'hr-employees-manage',
  HR_VIEW_EMPLOYEES_SETUP_DATA: 'hr-employees-view-setup-data',
  HR_MANAGE_EMPLOYEES_SETUP_DATA: 'hr-employees-manage-setup-data',

  HR_VIEW_TIME_ATTENDANCE: 'hr-employees-view-time-attendance',
  HR_MANAGE_LEAVES: 'hr-employees-manage-leaves',
  HR_APPROVE_LEAVES: 'hr-employees-approve-leaves',

  HR_VIEW_PAYROLL: 'hr-employees-view-payroll',
  HR_MANAGE_PAYROLL: 'hr-employees-manage-payroll',
  HR_APPROVE_LOANS: 'hr-employees-approve-loans',
  HR_APPROVE_LOAN_WRITE_OFFS: 'hr-employees-approve-loan-write-offs',
  HR_APPROVE_BONUSES: 'hr-employees-approve-bonuses',

  HR_VIEW_QMS: 'hr-employees-view-qms',
  HR_MANAGE_QMS: 'hr-employees-manage-qms',
  HR_APPROVE_DOCUMENTS: 'hr-employees-approve-documents',
  HR_REVIEW_APPRAISALS: 'hr-employees-review-appraisals',
  HR_VIEW_RESTRICTED_CAPA: 'hr-employees-view-restricted-capa',
  HR_MANAGE_DISCIPLINARY: 'hr-employees-manage-disciplinary',

  HR_USE_AI_ASSISTANT: 'hr-employees-use-ai-assistant',

  HR_EMPLOYEES_VIEW_AUDIT_LOGS: 'hr-employees-view-audit-logs',
  HR_EMPLOYEES_VIEW_PERMISSIONS: 'hr-employees-view-permissions',
  HR_EMPLOYEES_MANAGE_PERMISSIONS: 'hr-employees-manage-permissions',

  // ****************************************************************************************
  // Security Module
  // ****************************************************************************************
  SECURITY_MANAGE_SETUP_DATA: 'security-manage-setup-data',
  SECURITY_VIEW_AUDIT_LOGS: 'security-view-audit-logs',
  SECURITY_VIEW_PERMISSIONS: 'security-view-permissions',
  SECURITY_MANAGE_PERMISSIONS: 'security-manage-permissions',

  SECURITY_VIEW_VISITORS: 'security-view-visitors',
  SECURITY_CREATE_VISITORS: 'security-create-visitors',
  SECURITY_EDIT_VISITORS: 'security-edit-visitors',
  SECURITY_DELETE_VISITORS: 'security-delete-visitors',
  SECURITY_ADD_NIGHT_STAY: 'security-add-night-stay',
  SECURITY_ISSUE_PARKING_CARD: 'security-issue-parking-card',
  SECURITY_ISSUE_BAGGAGE_CARD: 'security-issue-baggage-card',

  // One per Security Report; none is included in View Visitors.
  SECURITY_VIEW_VISITOR_REPORT: 'security-view-visitor-report',
  SECURITY_VIEW_BAGGAGE_REPORT: 'security-view-baggage-report',
  SECURITY_VIEW_PARKING_REPORT: 'security-view-parking-report',

  SECURITY_VIEW_EVENTS: 'security-view-events',
  SECURITY_MANAGE_EVENTS: 'security-manage-events',

  SECURITY_VIEW_CARDS: 'security-view-cards',
  SECURITY_MANAGE_CARDS: 'security-manage-cards',

  SECURITY_VIEW_SECURITY_SERVER_DATA: 'security-view-security-server-data',
  SECURITY_MANAGE_SECURITY_SERVER_DATA: 'security-manage-security-server-data',
  SECURITY_SYNC_SECURITY_SERVER_DATA: 'security-sync-security-server-data',

  // Report Incidents includes seeing them (non-restricted); Manage includes View.
  SECURITY_REPORT_INCIDENTS: 'security-report-incidents',
  SECURITY_VIEW_INCIDENTS: 'security-view-incidents',
  SECURITY_MANAGE_INCIDENTS: 'security-manage-incidents',
  SECURITY_VIEW_RESTRICTED_INCIDENTS: 'security-view-restricted-incidents',
  // The ban / watch list; Manage includes View.
  SECURITY_VIEW_RESTRICTIONS: 'security-view-restrictions',
  SECURITY_MANAGE_RESTRICTIONS: 'security-manage-restrictions',
  SECURITY_MANAGE_LOST_FOUND: 'security-manage-lost-found',
  // Risks, inspections and drills: View QMS sees them; each Manage includes it.
  SECURITY_VIEW_QMS: 'security-view-qms',
  SECURITY_MANAGE_RISKS: 'security-manage-risks',
  SECURITY_MANAGE_INSPECTIONS: 'security-manage-inspections',
  SECURITY_USE_AI_ASSISTANT: 'security-use-ai-assistant',

  // ****************************************************************************************
  // Correspondence Module
  // ****************************************************************************************
  CORRESPONDENCE_VIEW_CONVERSATIONS: 'correspondence-view-conversations',
  CORRESPONDENCE_CORRESPOND_WITH_CALLERS: 'correspondence-correspond-with-callers',
  CORRESPONDENCE_TRANSCRIBE_LETTERS: 'correspondence-transcribe-letters',
  CORRESPONDENCE_RESPOND_TO_CONVERSATIONS: 'correspondence-respond-to-conversations',
  CORRESPONDENCE_FOLLOW_UP: 'correspondence-follow-up',
  CORRESPONDENCE_VIEW_PEGHAM_TOKENS: 'correspondence-view-pegham-tokens',
  CORRESPONDENCE_MANAGE_PEGHAM_TOKENS: 'correspondence-manage-pegham-tokens',
  CORRESPONDENCE_USE_AI_ASSISTANT: 'correspondence-use-ai-assistant',
  CORRESPONDENCE_VIEW_SETUP_DATA: 'correspondence-view-setup-data',
  CORRESPONDENCE_MANAGE_SETUP_DATA: 'correspondence-manage-setup-data',
  CORRESPONDENCE_VIEW_PERMISSIONS: 'correspondence-view-permissions',
  CORRESPONDENCE_MANAGE_PERMISSIONS: 'correspondence-manage-permissions',

  // ****************************************************************************************
  // Purchasing Module
  // ****************************************************************************************
  PURCHASING_VIEW_VENDORS: 'purchasing-view-vendors',
  PURCHASING_MANAGE_VENDORS: 'purchasing-manage-vendors',
  PURCHASING_MANAGE_CATALOG: 'purchasing-manage-catalog',

  PURCHASING_VIEW_REQUISITIONS: 'purchasing-view-requisitions',
  PURCHASING_MANAGE_REQUISITIONS: 'purchasing-manage-requisitions',
  PURCHASING_APPROVE_REQUISITIONS: 'purchasing-approve-requisitions',

  PURCHASING_VIEW_PROJECTS: 'purchasing-view-projects',
  PURCHASING_MANAGE_PROJECTS: 'purchasing-manage-projects',

  PURCHASING_VIEW_ORDERS: 'purchasing-view-orders',
  PURCHASING_MANAGE_ORDERS: 'purchasing-manage-orders',
  PURCHASING_APPROVE_ORDERS: 'purchasing-approve-orders',

  PURCHASING_VIEW_RECEIPTS: 'purchasing-view-receipts',
  PURCHASING_MANAGE_RECEIPTS: 'purchasing-manage-receipts',

  PURCHASING_VIEW_INVOICES: 'purchasing-view-invoices',
  PURCHASING_MANAGE_INVOICES: 'purchasing-manage-invoices',

  PURCHASING_VIEW_PAYMENTS: 'purchasing-view-payments',
  PURCHASING_MANAGE_PAYMENTS: 'purchasing-manage-payments',

  PURCHASING_VIEW_PETTY_CASH: 'purchasing-view-petty-cash',
  PURCHASING_MANAGE_PETTY_CASH_FUNDS: 'purchasing-manage-petty-cash-funds',
  PURCHASING_MANAGE_PETTY_CASH_VOUCHERS: 'purchasing-manage-petty-cash-vouchers',
  PURCHASING_APPROVE_PETTY_CASH_VOUCHERS: 'purchasing-approve-petty-cash-vouchers',
  PURCHASING_APPROVE_PETTY_CASH_REPLENISHMENTS: 'purchasing-approve-petty-cash-replenishments',

  PURCHASING_VIEW_REPORTS: 'purchasing-view-reports',
  PURCHASING_VIEW_AUDIT_LOGS: 'purchasing-view-audit-logs',
  PURCHASING_VIEW_PERMISSIONS: 'purchasing-view-permissions',
  PURCHASING_MANAGE_PERMISSIONS: 'purchasing-manage-permissions',

  // ****************************************************************************************
  // Stores Module
  // ****************************************************************************************
  // Held on the user (or a group), not per store.
  IN_MANAGE_PHYSICAL_STORES: 'stores-manage-physical-stores',
  IN_MANAGE_PHYSICAL_STORE_PERMISSIONS: 'stores-manage-physical-store-permissions',

  // Held per store (see stores-permissions.ts).
  IN_MANAGE_SETUP_DATA: 'stores-manage-setup-data',
  IN_MANAGE_STOCK_ITEMS: 'stores-manage-stock-items',

  IN_VIEW_STOCK_ADJUSTMENTS: 'stores-view-stock-adjustments',
  IN_MANAGE_STOCK_ADJUSTMENTS: 'stores-manage-stock-adjustments',
  IN_APPROVE_STOCK_ADJUSTMENTS: 'stores-approve-stock-adjustments',

  IN_VIEW_ISSUANCE_FORMS: 'stores-view-issuance-forms',
  IN_MANAGE_ISSUANCE_FORMS: 'stores-manage-issuance-forms',
  IN_APPROVE_ISSUANCE_FORMS: 'stores-approve-issuance-forms',

  IN_VIEW_PURCHASE_FORMS: 'stores-view-purchase-forms',
  IN_MANAGE_PURCHASE_FORMS: 'stores-manage-purchase-forms',
  IN_APPROVE_PURCHASE_FORMS: 'stores-approve-purchase-forms',

  // Raising requisitions with, and receiving goods from, Purchasing.
  IN_VIEW_REQUISITIONS: 'stores-view-requisitions',
  IN_MANAGE_REQUISITIONS: 'stores-manage-requisitions',
  IN_VIEW_RECEIPTS: 'stores-view-receipts',
  IN_MANAGE_RECEIPTS: 'stores-manage-receipts',
};

export default Permissions;
