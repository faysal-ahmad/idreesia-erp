import { formatKarachiDate } from '../hr-common/duty-planning-dates';
import { hrError } from '../hr-common/errors';

/*
 * Salary months are 'MM-yyyy' strings (as on salary rows), which don't sort
 * as text. These helpers compare and step them.
 */

const MONTH_PATTERN = /^(0[1-9]|1[0-2])-\d{4}$/;

export function isPayrollMonth(value: unknown): value is string {
  return typeof value === 'string' && MONTH_PATTERN.test(value);
}

export function requirePayrollMonth(
  value: string | null | undefined,
  what: string
): string {
  if (!isPayrollMonth(value)) {
    throw hrError('BAD_USER_INPUT', `Please enter the ${what} as MM-yyyy.`);
  }
  return value;
}

/** A number that orders months: yyyy * 12 + (MM - 1). */
export function payrollMonthIndex(month: string): number {
  return Number(month.slice(3)) * 12 + Number(month.slice(0, 2)) - 1;
}

export function payrollMonthFromIndex(index: number): string {
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return `${String(month).padStart(2, '0')}-${year}`;
}

export function addPayrollMonths(month: string, count: number): string {
  return payrollMonthFromIndex(payrollMonthIndex(month) + count);
}

export function comparePayrollMonths(a: string, b: string): number {
  return payrollMonthIndex(a) - payrollMonthIndex(b);
}

/** The salary month (in Pakistan) a moment falls in. */
export function payrollMonthOf(date: Date): string {
  const calendarDate = formatKarachiDate(date);
  return `${calendarDate.slice(5, 7)}-${calendarDate.slice(0, 4)}`;
}

/** The first and last calendar dates (YYYY-MM-DD) of a salary month. */
export function payrollMonthDates(month: string) {
  const year = Number(month.slice(3));
  const monthNumber = Number(month.slice(0, 2));
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const prefix = `${year}-${month.slice(0, 2)}`;
  return {
    firstDate: `${prefix}-01`,
    lastDate: `${prefix}-${String(lastDay).padStart(2, '0')}`,
  };
}
