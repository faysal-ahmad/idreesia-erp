import type { TagProps } from 'antd-mobile';
import {
  LoanStatusNames,
  type LoanStatusValue,
  LoanTypeNames,
  type LoanTypeValue,
} from 'meteor/idreesia-common/constants/hr/payments';
import {
  AcknowledgementMethod,
  AppraisalStatusNames,
  type AppraisalStatusValue,
  AppraisalTypeNames,
  type AppraisalTypeValue,
  CompetenceStatusNames,
  type CompetenceStatusValue,
  CompetencyLevelNames,
  HrDocumentCategoryNames,
  type HrDocumentCategoryValue,
  TrainingAttendanceNames,
  type TrainingAttendanceValue,
  TrainingResultNames,
  type TrainingResultValue,
  TrainingSessionStatusNames,
  type TrainingSessionStatusValue,
} from 'meteor/idreesia-common/constants/hr/qms';
import {
  EmploymentEventTypeNames,
  type EmploymentEventTypeValue,
  EmploymentStatusNames,
  type EmploymentStatusValue,
  ExitReasonNames,
  type ExitReasonValue,
  LeaveRequestStatusNames,
  type LeaveRequestStatusValue,
} from 'meteor/idreesia-common/constants/hr/employment';

// Labels and formats for My Employment Info, matching the web's HR - Employees.

/** DD-MM-YYYY from a calendar date (YYYY-MM-DD), as the web shows dates. */
export const formatCalendarDate = (value?: string | null) => {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return '';
  const [year, month, day] = value.split('-');
  return `${day}-${month}-${year}`;
};

/** "01-02-2026" or "01-02-2026 to 03-02-2026". */
export const formatDateRange = (fromDate?: string | null, toDate?: string | null) =>
  !toDate || toDate === fromDate
    ? formatCalendarDate(fromDate)
    : `${formatCalendarDate(fromDate)} to ${formatCalendarDate(toDate)}`;

/** "1 day", "2.5 days". */
export const formatDays = (days?: number | null) => {
  const value = Number(days ?? 0);
  return `${value} ${value === 1 ? 'day' : 'days'}`;
};

/** "09:00 am - 05:00 pm", or whichever end is known. */
export const formatTimings = (start?: string | null, end?: string | null) =>
  [start, end].filter(Boolean).join(' - ');

/** No working days on record means every day. */
export const formatWorkingDays = (days?: Array<string | null> | null) => {
  const shown = (days ?? []).filter(Boolean);
  return shown.length === 0 ? 'Every day' : shown.join(', ');
};

export const employmentStatusLabel = (status?: string | null) =>
  status ? EmploymentStatusNames[status as EmploymentStatusValue] ?? status : '';

export const employmentStatusColor = (status?: string | null) =>
  status === 'probation' ? 'warning' : 'success';

export const eventTypeLabel = (eventType?: string | null) =>
  eventType ? EmploymentEventTypeNames[eventType as EmploymentEventTypeValue] ?? eventType : '';

export const exitReasonLabel = (reason?: string | null) =>
  reason ? ExitReasonNames[reason as ExitReasonValue] ?? reason : '';

export const leaveStatusLabel = (status?: string | null) =>
  status ? LeaveRequestStatusNames[status as LeaveRequestStatusValue] ?? status : '';

export const leaveStatusColor = (status?: string | null) => {
  if (status === 'approved') return 'success';
  if (status === 'rejected') return 'danger';
  if (status === 'submitted') return 'primary';
  return 'default';
};

type TagColor = NonNullable<TagProps['color']>;

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** "March 2026" from a payroll month (MM-yyyy). */
export const formatPayrollMonth = (value?: string | null) => {
  const match = value ? /^(\d{2})-(\d{4})$/.exec(value) : null;
  if (!match) return value ?? '';
  return `${MONTHS[Number(match[1]) - 1] ?? match[1]} ${match[2]}`;
};

export const loanTypeLabel = (loanType?: string | null) =>
  loanType ? LoanTypeNames[loanType as LoanTypeValue] ?? loanType : '';

export const loanStatusLabel = (status?: string | null) =>
  status ? LoanStatusNames[status as LoanStatusValue] ?? status : '';

export const loanStatusColor = (status?: string | null): TagColor => {
  if (status === 'requested' || status === 'approved') return 'primary';
  if (status === 'active') return 'warning';
  if (status === 'settled') return 'success';
  if (status === 'rejected') return 'danger';
  return 'default';
};

export const documentCategoryLabel = (category?: string | null) =>
  category ? HrDocumentCategoryNames[category as HrDocumentCategoryValue] ?? category : '';

/** Who acknowledged: "by you", or "recorded by HR". */
export const acknowledgementMethodLabel = (method?: string | null) => {
  if (!method) return '';
  return method === AcknowledgementMethod.SELF ? 'by you' : 'recorded by HR';
};

export const competenceStatusLabel = (status?: string | null) =>
  status ? CompetenceStatusNames[status as CompetenceStatusValue] ?? status : '';

export const competenceStatusColor = (status?: string | null): TagColor => {
  if (status === 'met') return 'success';
  if (status === 'expiring' || status === 'below-level') return 'warning';
  if (status === 'expired' || status === 'missing') return 'danger';
  return 'default';
};

export const competencyLevelLabel = (level?: number | null) =>
  level ? CompetencyLevelNames[level] ?? String(level) : '';

export const trainingStatusLabel = (status?: string | null) =>
  status ? TrainingSessionStatusNames[status as TrainingSessionStatusValue] ?? status : '';

export const trainingAttendanceLabel = (attendance?: string | null) =>
  attendance ? TrainingAttendanceNames[attendance as TrainingAttendanceValue] ?? attendance : '';

export const trainingResultLabel = (result?: string | null) =>
  result ? TrainingResultNames[result as TrainingResultValue] ?? result : '';

export const appraisalStatusLabel = (status?: string | null) =>
  status ? AppraisalStatusNames[status as AppraisalStatusValue] ?? status : '';

export const appraisalStatusColor = (status?: string | null): TagColor => {
  if (status === 'reviewed') return 'primary';
  if (status === 'cancelled') return 'default';
  return 'success';
};

export const appraisalTypeLabel = (type?: string | null) =>
  type ? AppraisalTypeNames[type as AppraisalTypeValue] ?? type : '';

/** "4.25" for an appraisal rating; blank when not rated. */
export const formatRating = (value?: number | null) =>
  value == null ? '' : String(Math.round(value * 100) / 100);
