/**
 * Normalises a typed mobile number to E.164. Pakistani numbers may be typed
 * as 03XXXXXXXXX, 3XXXXXXXXX, 923XXXXXXXXX, 00923… or +923…; other countries
 * need a leading + (or 00) and 8-15 digits. Returns null if it isn't valid.
 */
export const toE164 = (input: string | null | undefined): string | null => {
  const trimmed = (input ?? '').trim();
  let digits = trimmed.replace(/\D/g, '');
  let international = trimmed.startsWith('+');
  if (!international && digits.startsWith('00')) {
    digits = digits.slice(2);
    international = true;
  }

  if (international) {
    if (digits.startsWith('92')) {
      return /^923\d{9}$/.test(digits) ? `+${digits}` : null;
    }
    return /^[1-9]\d{7,14}$/.test(digits) ? `+${digits}` : null;
  }

  if (/^03\d{9}$/.test(digits)) return `+92${digits.slice(1)}`;
  if (/^3\d{9}$/.test(digits)) return `+92${digits}`;
  if (/^923\d{9}$/.test(digits)) return `+${digits}`;
  return null;
};

/**
 * The digits to look for when searching stored E.164 numbers by part of a
 * number, however it is typed: "0300-123", "92300123" and "300 123" all give
 * "300123". Empty when the text isn't a phone number.
 */
export const toMobileSearchDigits = (input: string | null | undefined): string => {
  const text = (input ?? '').trim();
  if (!/^[+\d\s()-]+$/.test(text)) return '';
  return text.replace(/\D/g, '').replace(/^(0092|92|0+)/, '');
};

/**
 * A stored E.164 number the way Pakistani mobile numbers are typed and shown
 * in the ERP (0300-1234567). Numbers of other countries stay as they are.
 */
export const formatMobileNumber = (stored: string | null | undefined): string => {
  const match = /^\+92(3\d{2})(\d{7})$/.exec(stored ?? '');
  return match ? `0${match[1]}-${match[2]}` : (stored ?? '');
};

/**
 * The digits to compare landline numbers by, however they are typed:
 * "042-35761234", "(042) 3576 1234" and "+92 42 35761234" are all the same.
 */
export const toLandlineDigits = (input: string | null | undefined): string =>
  (input ?? '').replace(/\D/g, '').replace(/^(0092|92|0+)/, '');
