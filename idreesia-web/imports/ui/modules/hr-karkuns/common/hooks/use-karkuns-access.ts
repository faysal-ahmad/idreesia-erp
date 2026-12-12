import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';

/**
 * Which karkun, team, duty, roster and attendance parts to show. The server enforces
 * every permission; this only decides which buttons appear.
 */
export const useKarkunsAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const isSuperAdmin = !!user?.isSuperAdmin;
  const has = (permission: string) => isSuperAdmin || permissions.includes(permission);
  return {
    // Adding and editing karkuns, and changing a day on the roster.
    canManageKarkuns: has(Permissions.HR_MANAGE_KARKUNS),
    // A karkun's attendance sheets (the karkun page's Attendance Sheets tab).
    canViewTimeAttendance: has(Permissions.HR_KARKUNS_VIEW_TIME_ATTENDANCE),
    // Duties, their shifts and locations, and teams with their members.
    canManageSetup: has(Permissions.HR_MANAGE_KARKUNS_SETUP_DATA),
    canViewAuditLogs: has(Permissions.HR_KARKUNS_VIEW_AUDIT_LOGS),
    // Deleting a karkun is for super-admins only.
    canDeleteKarkuns: isSuperAdmin,
  };
};
