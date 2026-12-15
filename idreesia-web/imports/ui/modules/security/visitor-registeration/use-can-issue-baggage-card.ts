import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

/**
 * Whether the logged-in user may issue (and later take back) baggage cards.
 * Only decides what the UI offers - the server enforces the same permission.
 */
const useCanIssueBaggageCard = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_ISSUE_BAGGAGE_CARD);
};

export default useCanIssueBaggageCard;
