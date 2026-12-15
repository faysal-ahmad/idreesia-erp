import { beforeEach, describe, expect, it } from 'vitest';

import { VisitorCards, VisitorStays } from 'meteor/idreesia-common/server/collections/security';

import {
  ensureCardNumberIndexes,
  findVisitorCardByNumber,
  findVisitorStayByNumber,
} from './card-numbers';

beforeEach(async () => {
  await ensureCardNumberIndexes();
  await (VisitorCards.rawCollection() as any).insertMany([
    { _id: 'unnumbered' },
    { _id: 'c1', cardNumber: 'BAG-2612-0001' },
    { _id: 'c2', cardNumber: 'BAG-2612-0010' },
  ]);
  await (VisitorStays.rawCollection() as any).insertMany([
    { _id: 'old' },
    { _id: 's1', cardNumber: 'Ns-2612-0001' },
  ]);
});

describe('searching by card number', () => {
  it('finds a card or a stay, ignoring case and surrounding spaces', async () => {
    expect(await findVisitorCardByNumber(' bag-2612-0001 ')).toMatchObject({ _id: 'c1' });
    expect(await findVisitorStayByNumber('NS-2612-0001')).toMatchObject({ _id: 's1' });
  });

  it('matches the whole number only', async () => {
    expect(await findVisitorCardByNumber('BAG-2612-001')).toBeNull();
    expect(await findVisitorCardByNumber('BAG-2612-.*')).toBeNull();
  });

  it('finds nothing for an empty number', async () => {
    expect(await findVisitorCardByNumber('  ')).toBeNull();
    expect(await findVisitorStayByNumber('')).toBeNull();
  });
});
