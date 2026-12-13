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
      { key: Permissions.SECURITY_ADD_NIGHT_STAY, name: 'Add Night Stay', description: 'Add a night stay for a visitor and print its token' },
      { key: Permissions.SECURITY_ISSUE_PARKING_TOKEN, name: 'Issue Parking Token', description: 'Issue a parking token to a visitor and take it back on return' },
      { key: Permissions.SECURITY_ISSUE_BAGGAGE_TOKEN, name: 'Issue Baggage Token', description: 'Issue a baggage token to a visitor and take it back on return' },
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
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      { key: Permissions.SECURITY_MANAGE_SETUP_DATA, name: 'Manage Setup Data', description: 'Manage Security setup data' },
      { key: Permissions.SECURITY_VIEW_AUDIT_LOGS, name: 'View Audit Logs', description: 'The Audit Logs page' },
      { key: Permissions.SECURITY_MANAGE_PERMISSIONS, name: 'Manage Security Permissions', description: 'See who holds each Security permission, and add or remove users and groups' },
    ],
  },
];

export default SecurityPermissionCatalog;
