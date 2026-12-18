import { securityError } from './errors';

export interface ActingUser {
  _id: string;
}

const MAX_NAME_LENGTH = 255;

export const cleanText = (value?: string | null): string | undefined => {
  const text = value?.trim();
  return text || undefined;
};

/** A required single-line text: trimmed, whitespace collapsed, bounded. */
export function requireText(
  value: string | null | undefined,
  what: string,
  maxLength = MAX_NAME_LENGTH
): string {
  const text = (value ?? '').trim().replace(/\s+/g, ' ');
  if (!text) throw securityError('BAD_USER_INPUT', `${what} is required.`);
  if (text.length > maxLength) {
    throw securityError('BAD_USER_INPUT', `${what} is too long.`);
  }
  return text;
}

export type DateInput = string | number | Date | null | undefined;

/**
 * A date from the API: milliseconds since the epoch (as a number or a digit
 * string, which is what the web app sends), an ISO string or a Date. Blank is
 * "no date".
 */
export function parseSecurityDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === '') return null;
  let date: Date;
  if (value instanceof Date) date = new Date(value);
  else if (typeof value === 'number') date = new Date(value);
  else {
    const text = value.trim();
    if (!text) return null;
    date = /^\d+$/.test(text) ? new Date(Number(text)) : new Date(text);
  }
  if (Number.isNaN(date.getTime())) {
    throw securityError('BAD_USER_INPUT', 'That date is not valid.');
  }
  return date;
}

/** Like parseSecurityDate, for a date that must be given. */
export function requireSecurityDate(value: DateInput, what: string): Date {
  const date = parseSecurityDate(value);
  if (!date) throw securityError('BAD_USER_INPUT', `Please enter the ${what}.`);
  return date;
}

/** Splits values into $set and $unset, so empty optional fields are removed. */
export function setAndUnset(values: Record<string, unknown>) {
  const $set: Record<string, unknown> = {};
  const $unset: Record<string, ''> = {};
  Object.entries(values).forEach(([key, value]) => {
    if (value === null || value === undefined) $unset[key] = '';
    else $set[key] = value;
  });
  return { $set, $unset };
}
