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
  return {
    // Adding and editing karkuns.
    canManageKarkuns: has(Permissions.MEHFIL_COORDINATION_MANAGE_KARKUNS),
    // Deleting a karkun is for super-admins only.
    canDeleteKarkuns: isSuperAdmin,
    canManagePermissions: has(Permissions.MEHFIL_COORDINATION_MANAGE_PERMISSIONS),
  };
};
