import { Permissions } from 'meteor/idreesia-common/constants';
import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';

export type SecurityCardKind = 'karkun' | 'employee';

// 'meeting' is the monthly meeting card; 'identity' the karkun or employee card.
export type SecurityCardType = 'meeting' | 'identity';

/**
 * Whether the logged-in user may generate new cards. Only decides what the UI
 * offers - the server enforces the same permission on the mutation.
 */
export const useCanManageCards = () => {
  const { user } = useLoggedInUser();
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return (user.permissions ?? []).includes(Permissions.SECURITY_MANAGE_CARDS);
};

/** Print page query params: the selected people and the karkun duty filter. */
export const printQueryString = (params: {
  personIds: string[];
  dutyId?: string | null;
  dutyShiftId?: string | null;
}) =>
  new URLSearchParams({
    personIds: params.personIds.join(','),
    dutyId: params.dutyId ?? '',
    dutyShiftId: params.dutyShiftId ?? '',
  }).toString();
