import dayjs from 'dayjs';

import {
  EmploymentStatus,
  EmploymentStatusNames,
  type EmploymentStatusValue,
} from 'meteor/idreesia-common/constants/hr/employment';

/*
 * The employment details the employee print pages show in place of karkun
 * duties: job, status and start date.
 */

interface PrintedEmployeeData {
  job?: { name?: string | null } | null;
  employmentStatus?: string | null;
  employmentStartDate?: string | null;
  probationEndDate?: string | null;
}

const formatDate = (value?: string | null) =>
  value ? dayjs(Number(value)).format('DD MMM YYYY') : '';

export const jobText = (employeeData?: PrintedEmployeeData | null) =>
  employeeData?.job?.name ?? '';

/** "Confirmed", or "Probation (until 01 Jan 2027)". */
export const statusText = (employeeData?: PrintedEmployeeData | null) => {
  const status = employeeData?.employmentStatus as EmploymentStatusValue | null | undefined;
  if (!status) return '';
  const name = EmploymentStatusNames[status] ?? status;
  const probationEnd = formatDate(employeeData?.probationEndDate);
  return status === EmploymentStatus.PROBATION && probationEnd
    ? `${name} (until ${probationEnd})`
    : name;
};

export const employmentStartText = (employeeData?: PrintedEmployeeData | null) =>
  formatDate(employeeData?.employmentStartDate);
