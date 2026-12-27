import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Which Correspondence pages and actions to show. The server enforces every
 * permission; this only decides what the UI offers.
 */
const useCorrespondenceAccess = () => {
  const { user } = useLoggedInUser();
  const has = (permission: string) =>
    !!user && (!!user.isSuperAdmin || (user.permissions ?? []).includes(permission));
  const canManageConversations = has(Permissions.CORRESPONDENCE_MANAGE_CONVERSATIONS);
  const canManagePermissions = has(Permissions.CORRESPONDENCE_MANAGE_PERMISSIONS);
  return {
    // Managing includes viewing.
    canViewConversations:
      has(Permissions.CORRESPONDENCE_VIEW_CONVERSATIONS) || canManageConversations,
    canManageConversations,
    canManageInboxes: has(Permissions.CORRESPONDENCE_MANAGE_INBOXES),
    canManageIssueCategories: has(Permissions.CORRESPONDENCE_MANAGE_ISSUE_CATEGORIES),
    canViewPermissions:
      has(Permissions.CORRESPONDENCE_VIEW_PERMISSIONS) || canManagePermissions,
    canManagePermissions,
  };
};

export default useCorrespondenceAccess;
