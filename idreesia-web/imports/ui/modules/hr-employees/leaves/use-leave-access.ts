import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';

/**
 * Which leave actions to show. The server enforces every permission; this
 * only decides which buttons appear.
 */
const useLeaveAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) =>
    !!user?.isSuperAdmin || permissions.includes(permission);
  const canManage = has(Permissions.HR_MANAGE_LEAVES);
  const canApprove = has(Permissions.HR_APPROVE_LEAVES);
  return {
    canView: has(Permissions.HR_VIEW_TIME_ATTENDANCE) || canManage || canApprove,
    canManage,
    canApprove,
  };
};

export default useLeaveAccess;
