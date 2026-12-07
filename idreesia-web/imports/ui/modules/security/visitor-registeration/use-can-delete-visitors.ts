import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Whether the logged-in user may delete visitors. Only decides what the UI
 * offers - the server enforces the same permission on the mutation.
 */
const useCanDeleteVisitors = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_DELETE_VISITORS);
};

export default useCanDeleteVisitors;
