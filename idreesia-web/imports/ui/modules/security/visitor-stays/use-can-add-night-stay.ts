import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Whether the logged-in user may add night stays and print their tokens.
 * Only decides what the UI offers - the server enforces the same permission
 * when a stay is added.
 */
const useCanAddNightStay = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_ADD_NIGHT_STAY);
};

export default useCanAddNightStay;
