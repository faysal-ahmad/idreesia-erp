import Permissions from '../permissions';

export interface SecurityPermissionInfo {
  /** The permission string, e.g. "security-view-visitors". */
  key: string;
  name: string;
  description: string;
}

export interface SecurityPermissionGroup {
  featureKey: string;
  featureName: string;
  permissions: SecurityPermissionInfo[];
}

/**
 * The Security permissions, grouped as the Permissions page shows them. Keep
 * it in step with `SecurityPermissionsData` in the Admin permission picker.
 */
const SecurityPermissionCatalog: SecurityPermissionGroup[] = [
  {
    featureKey: 'visitors',
    featureName: 'Visitors',
    permissions: [
      { key: Permissions.SECURITY_VIEW_VISITORS, name: 'View Visitors', description: 'See visitors and visitor stays' },
      { key: Permissions.SECURITY_CREATE_VISITORS, name: 'Create Visitors', description: 'Register new visitors' },
      { key: Permissions.SECURITY_EDIT_VISITORS, name: 'Edit Visitors', description: 'Edit visitors, their pictures and notes, and edit or cancel their stays' },
      { key: Permissions.SECURITY_DELETE_VISITORS, name: 'Delete Visitors', description: 'Delete visitors (soft delete; restorable from Admin > Deleted People)' },
      { key: Permissions.SECURITY_ADD_NIGHT_STAY, name: 'Add Night Stay', description: 'Add a night stay for a visitor and print its card' },
      { key: Permissions.SECURITY_ISSUE_PARKING_CARD, name: 'Issue Parking Card', description: 'Issue a parking card to a visitor and take it back on return' },
      { key: Permissions.SECURITY_ISSUE_BAGGAGE_CARD, name: 'Issue Baggage Card', description: 'Issue a baggage card to a visitor and take it back on return' },
    ],
  },
  {
    featureKey: 'reports',
    featureName: 'Security Reports',
    permissions: [
      { key: Permissions.SECURITY_VIEW_VISITOR_REPORT, name: 'View Visitor Report', description: 'The Visitor Report: visitors with their night stays and cards in a date range' },
      { key: Permissions.SECURITY_VIEW_BAGGAGE_REPORT, name: 'View Baggage Report', description: 'The Baggage Report: every outstanding baggage card' },
      { key: Permissions.SECURITY_VIEW_PARKING_REPORT, name: 'View Parking Report', description: 'The Parking Report: every outstanding parking card' },
    ],
  },
  {
    featureKey: 'events',
    featureName: 'Events',
    permissions: [
      { key: Permissions.SECURITY_VIEW_EVENTS, name: 'View Events', description: 'See events' },
      { key: Permissions.SECURITY_MANAGE_EVENTS, name: 'Manage Events', description: 'Add and manage events, their karkuns and duties' },
    ],
  },
  {
    featureKey: 'security-cards',
    featureName: 'Security Cards',
    permissions: [
      { key: Permissions.SECURITY_VIEW_CARDS, name: 'View Security Cards', description: 'See karkuns and employees, and print their cards' },
      { key: Permissions.SECURITY_MANAGE_CARDS, name: 'Manage Security Cards', description: 'Generate new karkun and employee cards, which stops the previous cards from working' },
    ],
  },
  {
    featureKey: 'security-server',
    featureName: 'Security Server',
    permissions: [
      { key: Permissions.SECURITY_VIEW_SECURITY_SERVER_DATA, name: 'View Security Server Data', description: 'See alerts, profiles, channels and usage' },
      { key: Permissions.SECURITY_MANAGE_SECURITY_SERVER_DATA, name: 'Manage Security Server Data', description: 'Manage security server profiles and channels' },
      { key: Permissions.SECURITY_SYNC_SECURITY_SERVER_DATA, name: 'Sync Security Server Data', description: 'Sync data with the security server' },
    ],
  },
  {
    featureKey: 'incidents',
    featureName: 'Incidents',
    permissions: [
      { key: Permissions.SECURITY_REPORT_INCIDENTS, name: 'Report Incidents', description: 'Report incidents, add to their timeline and evidence, and see incidents that are not restricted' },
      { key: Permissions.SECURITY_VIEW_INCIDENTS, name: 'View Incidents', description: 'See incidents that are not restricted, their investigation and actions' },
      { key: Permissions.SECURITY_MANAGE_INCIDENTS, name: 'Manage Incidents', description: 'Edit incidents, investigate them, plan and verify corrective actions, close and reopen them' },
      { key: Permissions.SECURITY_VIEW_RESTRICTED_INCIDENTS, name: 'View Restricted Incidents', description: 'See and mark restricted incidents (e.g. involving minors or misconduct)' },
    ],
  },
  {
    featureKey: 'restrictions',
    featureName: 'Ban / Watch List',
    permissions: [
      { key: Permissions.SECURITY_VIEW_RESTRICTIONS, name: 'View Ban / Watch List', description: 'See who is banned or watched, why, and the cards issued to them anyway' },
      { key: Permissions.SECURITY_MANAGE_RESTRICTIONS, name: 'Manage Ban / Watch List', description: 'Ban or watch people, change their entries and lift them' },
    ],
  },
  {
    featureKey: 'lost-found',
    featureName: 'Lost & Found',
    permissions: [
      { key: Permissions.SECURITY_MANAGE_LOST_FOUND, name: 'Manage Lost & Found', description: 'Record lost and found items, match them, and return or dispose of them' },
    ],
  },
  {
    featureKey: 'qms',
    featureName: 'Risks, Inspections & Drills',
    permissions: [
      { key: Permissions.SECURITY_VIEW_QMS, name: 'View Risks, Inspections & Drills', description: 'See the risk register, pre-event assessments, inspections and drills' },
      { key: Permissions.SECURITY_MANAGE_RISKS, name: 'Manage Risks', description: 'Add, review and close risks, and prepare pre-event assessments' },
      { key: Permissions.SECURITY_MANAGE_INSPECTIONS, name: 'Manage Inspections & Drills', description: 'Manage inspection checklists, carry out inspections, record drills, and raise incidents from what they find' },
    ],
  },
  {
    featureKey: 'ai-assistant',
    featureName: 'AI Assistant',
    permissions: [
      { key: Permissions.SECURITY_USE_AI_ASSISTANT, name: 'Use AI Assistant', description: 'Ask the AI assistant about Security data. Its answers only use what the other permissions allow. Also translates texts in the Transcribe tool' },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.SECURITY_MANAGE_SETUP_DATA, name: 'Manage Setup Data', description: 'Manage Security setup data, including incident categories and security areas' },
      { key: Permissions.SECURITY_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.SECURITY_VIEW_PERMISSIONS, name: 'View Permissions', description: 'See who holds each Security permission, and the user groups and their members' },
      { key: Permissions.SECURITY_MANAGE_PERMISSIONS, name: 'Manage Permissions', description: 'Everything in View Permissions, plus add or remove users, groups and committees, and manage the user groups' },
    ],
  },
];

export default SecurityPermissionCatalog;
