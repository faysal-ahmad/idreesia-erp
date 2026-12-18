import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';

/**
 * Which Mehfil Coordination actions to show. The server enforces every
 * permission; this only decides which buttons and menu items appear.
 */
export const useMehfilCoordinationAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const isSuperAdmin = !!user?.isSuperAdmin;
  const has = (permission: string) => isSuperAdmin || permissions.includes(permission);
  const canManageKarkuns = has(Permissions.MEHFIL_COORDINATION_MANAGE_KARKUNS);
  const canManageVisits = has(Permissions.MEHFIL_COORDINATION_MANAGE_VISITS);
  const canManageSetupData = has(Permissions.MEHFIL_COORDINATION_MANAGE_SETUP_DATA);
  const canManagePermissions = has(Permissions.MEHFIL_COORDINATION_MANAGE_PERMISSIONS);
  return {
    // Managing includes viewing.
    canViewKarkuns: has(Permissions.MEHFIL_COORDINATION_VIEW_KARKUNS) || canManageKarkuns,
    // Adding and editing karkuns.
    canManageKarkuns,
    // Deleting a karkun is for super-admins only.
    canDeleteKarkuns: isSuperAdmin,
    canViewVisits: has(Permissions.MEHFIL_COORDINATION_VIEW_VISITS) || canManageVisits,
    // Planning visits, recording notes and managing action items.
    canManageVisits,
    canViewSetupData:
      has(Permissions.MEHFIL_COORDINATION_VIEW_SETUP_DATA) || canManageSetupData,
    // Adding, renaming and moving organization locations.
    canManageSetupData,
    canViewPermissions:
      has(Permissions.MEHFIL_COORDINATION_VIEW_PERMISSIONS) || canManagePermissions,
    canManagePermissions,
  };
};
