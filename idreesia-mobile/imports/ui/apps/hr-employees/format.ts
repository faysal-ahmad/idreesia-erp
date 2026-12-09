import type { TagProps } from 'antd-mobile';
import {
  BonusRunStatusNames,
  type BonusRunStatusValue,
  LoanStatusNames,
  type LoanStatusValue,
  LoanWriteOffStatusNames,
  type LoanWriteOffStatusValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import {
  HrDocumentRevisionStatusNames,
  type HrDocumentRevisionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';

export { formatMoney } from '../purchasing/format';
export { formatDate, formatDateTime, formatSize } from '../../workspaces/meetings/format';
export {
  documentCategoryLabel,
  formatCalendarDate,
  formatDateRange,
  formatDays,
  formatPayrollMonth,
  formatWorkingDays,
  loanTypeLabel,
  employmentStatusColor,
  employmentStatusLabel,
  leaveStatusColor,
  leaveStatusLabel,
} from '../my-employment-info/format';

type TagColor = NonNullable<TagProps['color']>;

/** Status labels across the HR approval records. */
export const approvalStatusLabel = (status?: string | null) => {
  if (!status) return '';
  return (
    LoanStatusNames[status as LoanStatusValue] ??
    LoanWriteOffStatusNames[status as LoanWriteOffStatusValue] ??
    BonusRunStatusNames[status as BonusRunStatusValue] ??
    HrDocumentRevisionStatusNames[status as HrDocumentRevisionStatusValue] ??
    status
  );
};

export const approvalStatusColor = (status?: string | null): TagColor => {
  if (status === 'requested' || status === 'submitted') return 'primary';
  if (['approved', 'active', 'settled', 'paid'].includes(status ?? '')) return 'success';
  if (status === 'rejected') return 'danger';
  return 'default';
};
