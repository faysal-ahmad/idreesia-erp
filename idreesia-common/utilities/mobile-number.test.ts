import { describe, expect, it } from 'vitest';

import {
  formatMobileNumber,
  toE164,
  toLandlineDigits,
  toMobileSearchDigits,
} from './mobile-number';

describe('toE164', () => {
  it.each([
    ['0300 1234567', '+923001234567'],
    ['3001234567', '+923001234567'],
    ['923001234567', '+923001234567'],
    ['0092-300-1234567', '+923001234567'],
    ['+92 (300) 1234567', '+923001234567'],
    ['+44 7700 900123', '+447700900123'],
  ])('normalises %s', (input, expected) => {
    expect(toE164(input)).toBe(expected);
  });

  it.each(['', null, undefined, '0300 123', '061 4512345', '+92 61 4512345', 'abc'])(
    'refuses %s',
    input => {
      expect(toE164(input)).toBeNull();
    }
  );
});

describe('toMobileSearchDigits', () => {
  it('ignores how the start of the number is typed', () => {
    for (const text of ['0300-123', '+92 300 123', '0092300123', '300 123']) {
      expect(toMobileSearchDigits(text)).toBe('300123');
    }
  });

  it('is empty for text that is not a number', () => {
    expect(toMobileSearchDigits('Ali 300')).toBe('');
    expect(toMobileSearchDigits('0')).toBe('');
  });
});

describe('formatMobileNumber', () => {
  it('shows Pakistani numbers as they are typed, others as stored', () => {
    expect(formatMobileNumber('+923001234567')).toBe('0300-1234567');
    expect(formatMobileNumber('+447700900123')).toBe('+447700900123');
    expect(formatMobileNumber(null)).toBe('');
  });
});

describe('toLandlineDigits', () => {
  it('is the same however the number is typed', () => {
    for (const text of ['042-35761234', '(042) 3576 1234', '+92 42 35761234', '0092 42 35761234']) {
      expect(toLandlineDigits(text), text).toBe('4235761234');
    }
  });
});
