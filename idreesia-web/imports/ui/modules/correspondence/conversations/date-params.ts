import dayjs, { type Dayjs } from 'dayjs';

/* Dates of a list's filter, as they are kept in the URL. */

const DATE_PARAM = 'YYYY-MM-DD';

export type DateRange = [Dayjs | null, Dayjs | null] | null;

export const toDateParam = (value?: Dayjs | null) => (value ? value.format(DATE_PARAM) : '');
export const fromDateParam = (value: string) => (value ? dayjs(value, DATE_PARAM) : null);

/** The range for the date picker; null when there is none. */
export const toDateRange = (from: string, to: string): DateRange =>
  from || to ? [fromDateParam(from), fromDateParam(to)] : null;

/** The first and last moment of a day, for the server. */
export const startOfDay = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).startOf('day').valueOf()) : null;
export const endOfDay = (value: string) =>
  value ? String(dayjs(value, DATE_PARAM).endOf('day').valueOf()) : null;

/** e.g. "01 Dec 2026 – …" */
export const dateRangeLabel = (from: string, to: string) =>
  [from, to].map(value => fromDateParam(value)?.format('DD MMM YYYY') ?? '…').join(' – ');
