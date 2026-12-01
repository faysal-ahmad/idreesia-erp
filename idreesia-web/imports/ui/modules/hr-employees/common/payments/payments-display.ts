import dayjs from 'dayjs';

import { useLoggedInUser } from 'meteor/idreesia-common/hooks/common';
import { Permissions } from 'meteor/idreesia-common/constants';
import type {
  BonusRunStatusValue,
  LoanStatusValue,
  LoanWriteOffStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';

/** "Mar 2024" for a salary month ("03-2024"). */
export const formatPayrollMonth = (month?: string | null) =>
  month ? dayjs(`${month.slice(3)}-${month.slice(0, 2)}-01`).format('MMM YYYY') : '';

/** A dayjs month back to "MM-yyyy". */
export const toPayrollMonth = (value?: dayjs.Dayjs | null) =>
  value ? value.format('MM-YYYY') : null;

/** A "MM-yyyy" salary month as a dayjs, for a month picker. */
export const fromPayrollMonth = (month?: string | null) =>
  month ? dayjs(`${month.slice(3)}-${month.slice(0, 2)}-01`) : null;

/** "12 Mar 2024" for a timestamp the server sends as milliseconds. */
export const formatPaymentDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY') : '';

export const formatAmount = (value?: number | null) =>
  value == null ? '' : Number(value).toLocaleString('en-PK', { maximumFractionDigits: 2 });

export const LOAN_STATUS_COLORS: Record<LoanStatusValue, string> = {
  requested: 'gold',
  approved: 'blue',
  rejected: 'red',
  cancelled: 'default',
  active: 'green',
  settled: 'default',
  'written-off': 'purple',
};

export const WRITE_OFF_STATUS_COLORS: Record<LoanWriteOffStatusValue, string> = {
  requested: 'gold',
  approved: 'green',
  rejected: 'red',
  cancelled: 'default',
};

export const BONUS_RUN_STATUS_COLORS: Record<BonusRunStatusValue, string> = {
  draft: 'gold',
  approved: 'blue',
  paid: 'green',
  cancelled: 'default',
};

/**
 * Which loan and bonus actions to show. The server enforces every
 * permission; this only decides which buttons appear.
 */
export const usePaymentsAccess = () => {
  const { user } = useLoggedInUser();
  const permissions = (user?.permissions ?? []) as string[];
  const has = (permission: string) =>
    !!user?.isSuperAdmin || permissions.includes(permission);
  return {
    canViewLoans:
      has(Permissions.HR_VIEW_LOANS) ||
      has(Permissions.HR_MANAGE_LOANS) ||
      has(Permissions.HR_APPROVE_LOANS) ||
      has(Permissions.HR_APPROVE_LOAN_WRITE_OFFS),
    canManageLoans: has(Permissions.HR_MANAGE_LOANS),
    canApproveLoans: has(Permissions.HR_APPROVE_LOANS),
    canApproveWriteOffs: has(Permissions.HR_APPROVE_LOAN_WRITE_OFFS),
    canViewBonuses:
      has(Permissions.HR_VIEW_BONUSES) ||
      has(Permissions.HR_MANAGE_BONUSES) ||
      has(Permissions.HR_APPROVE_BONUSES),
    canManageBonuses: has(Permissions.HR_MANAGE_BONUSES),
    canApproveBonuses: has(Permissions.HR_APPROVE_BONUSES),
  };
};
