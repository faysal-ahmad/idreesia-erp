import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Whether the logged-in user may edit visitors (details, picture and notes)
 * and edit or cancel their stays. Only decides what the UI offers - the
 * server enforces the same permission on the mutations.
 */
const useCanEditVisitors = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_EDIT_VISITORS);
};

export default useCanEditVisitors;
