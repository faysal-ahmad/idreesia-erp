import { Permissions } from 'meteor/idreesia-common/constants';

import { useCurrentUser } from '../../hooks';

/** What the signed-in user may do in HR - Employees. For the UI only; the server enforces every one. */
export const useHrAccess = () => {
  const { user, userLoading } = useCurrentUser();
  const granted = user?.permissions ?? [];
  const has = (...permissions: string[]) => permissions.some(permission => granted.includes(permission));

  return {
    loading: userLoading && !user,
    canApproveLeaves: has(Permissions.HR_APPROVE_LEAVES),
    canApproveLoans: has(Permissions.HR_APPROVE_LOANS),
    canApproveWriteOffs: has(Permissions.HR_APPROVE_LOAN_WRITE_OFFS),
    canApproveBonuses: has(Permissions.HR_APPROVE_BONUSES),
    canApproveDocuments: has(Permissions.HR_APPROVE_DOCUMENTS),
  };
};
