import Permissions from './permissions';

export interface MehfilCoordinationPermissionInfo {
  /** The permission string, e.g. "mehfil-coordination-view-karkuns". */
  key: string;
  name: string;
  description: string;
}

export interface MehfilCoordinationPermissionGroup {
  featureKey: string;
  featureName: string;
  permissions: MehfilCoordinationPermissionInfo[];
}

/*
 * The permissions of the Mehfil Coordination module, grouped as its
 * Permissions page shows them. Keep them in step with
 * `MehfilCoordinationPermissionsData` in the Admin permission picker.
 */
export const MehfilCoordinationPermissionCatalog: MehfilCoordinationPermissionGroup[] = [
  {
    featureKey: 'karkuns',
    featureName: 'Karkuns',
    permissions: [
      {
        key: Permissions.MEHFIL_COORDINATION_VIEW_KARKUNS,
        name: 'View Karkuns',
        description: 'See the karkuns of every city',
      },
      {
        key: Permissions.MEHFIL_COORDINATION_MANAGE_KARKUNS,
        name: 'Manage Karkuns',
        description: 'Add, edit and manage the karkuns of every city',
      },
    ],
  },
  {
    featureKey: 'visits',
    featureName: 'Visits',
    permissions: [
      {
        key: Permissions.MEHFIL_COORDINATION_VIEW_VISITS,
        name: 'View Visits',
        description: 'See planned and past visits, with their notes and action items',
      },
      {
        key: Permissions.MEHFIL_COORDINATION_MANAGE_VISITS,
        name: 'Manage Visits',
        description: 'Plan and edit visits, record visit notes and manage action items',
      },
    ],
  },
  {
    featureKey: 'setup-data',
    featureName: 'Setup Data',
    permissions: [
      {
        key: Permissions.MEHFIL_COORDINATION_VIEW_SETUP_DATA,
        name: 'View Setup Data',
        description: 'See the organization locations, the committees of each, and the team members',
      },
      {
        key: Permissions.MEHFIL_COORDINATION_MANAGE_SETUP_DATA,
        name: 'Manage Setup Data',
        description: 'Add, rename and move organization locations, edit mehfil details, and add or remove team members',
      },
    ],
  },
  {
    featureKey: 'administration',
    featureName: 'Administration',
    permissions: [
      {
        key: Permissions.MEHFIL_COORDINATION_VIEW_PERMISSIONS,
        name: 'View Permissions',
        description: 'See who holds each Mehfil Coordination permission, and the user groups and their members',
      },
      {
        key: Permissions.MEHFIL_COORDINATION_MANAGE_PERMISSIONS,
        name: 'Manage Permissions',
        description: 'Everything in View Permissions, plus add or remove users, groups and committees, and manage the user groups',
      },
    ],
  },
];
