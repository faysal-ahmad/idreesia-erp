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
  const canCorrespond = has(Permissions.CORRESPONDENCE_CORRESPOND_WITH_CALLERS);
  const canTranscribe = has(Permissions.CORRESPONDENCE_TRANSCRIBE_LETTERS);
  const canRespond = has(Permissions.CORRESPONDENCE_RESPOND_TO_CONVERSATIONS);
  const canFollowUp = has(Permissions.CORRESPONDENCE_FOLLOW_UP);
  const canManagePermissions = has(Permissions.CORRESPONDENCE_MANAGE_PERMISSIONS);
  const canManageSetupData = has(Permissions.CORRESPONDENCE_MANAGE_SETUP_DATA);
  return {
    canCorrespond,
    canTranscribe,
    canRespond,
    canFollowUp,
    canEditPeople: canCorrespond || canTranscribe || canRespond || canFollowUp,
    // Managing and the like include viewing.
    canViewConversations:
      has(Permissions.CORRESPONDENCE_VIEW_CONVERSATIONS) ||
      canCorrespond ||
      canTranscribe ||
      canRespond ||
      canFollowUp,
    canViewSetupData: has(Permissions.CORRESPONDENCE_VIEW_SETUP_DATA) || canManageSetupData,
    canManageSetupData,
    canViewPermissions:
      has(Permissions.CORRESPONDENCE_VIEW_PERMISSIONS) || canManagePermissions,
    canManagePermissions,
  };
};

export default useCorrespondenceAccess;
