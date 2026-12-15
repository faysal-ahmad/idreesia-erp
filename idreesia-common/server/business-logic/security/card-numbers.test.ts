import { describe, expect, it } from 'vitest';

import { nextCardNumber } from './card-numbers';

describe('nextCardNumber', () => {
  const december = new Date('2026-12-15T10:00:00Z');

  it('counts up from 1 for each code', async () => {
    expect(await nextCardNumber('BAG', december)).toBe('BAG-2612-0001');
    expect(await nextCardNumber('BAG', december)).toBe('BAG-2612-0002');
    expect(await nextCardNumber('PRK', december)).toBe('PRK-2612-0001');
  });

  it('restarts when the month changes in Karachi', async () => {
    await nextCardNumber('BAG', december);
    // 23:59 on 31 December, then midnight on 1 January, Karachi time.
    expect(await nextCardNumber('BAG', new Date('2026-12-31T18:59:00Z'))).toBe('BAG-2612-0002');
    expect(await nextCardNumber('BAG', new Date('2026-12-31T19:00:00Z'))).toBe('BAG-2701-0001');
  });

  it('gives cards issued at the same moment different numbers', async () => {
    const numbers = await Promise.all(
      Array.from({ length: 20 }, () => nextCardNumber('BAG', december))
    );
    expect(new Set(numbers).size).toBe(20);
  });

  it('shares the count between spellings of a code that differ only in case', async () => {
    await nextCardNumber('BAG', december);
    expect(await nextCardNumber('bag', december)).toBe('bag-2612-0002');
  });
});
