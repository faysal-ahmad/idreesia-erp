import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Whether the logged-in user may register visitors, one at a time or from a
 * CSV file. Only decides what the UI offers - the server enforces the same
 * permission on the mutations.
 */
const useCanCreateVisitors = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_CREATE_VISITORS);
};

export default useCanCreateVisitors;
