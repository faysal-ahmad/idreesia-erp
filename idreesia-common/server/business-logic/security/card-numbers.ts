import type { SecurityBoothTypeValue } from 'meteor/idreesia-common/constants/security';
import { SecurityBoothTypeNames } from 'meteor/idreesia-common/constants/security';
import {
  SecurityBooths,
  SecurityCardCounters,
  VisitorCards,
  VisitorStays,
  type VisitorCardDocument,
} from 'meteor/idreesia-common/server/collections/security';

import { formatKarachiDate } from '../hr-common/duty-planning-dates';
import { securityError } from './errors';

/**
 * The code of the booth a card is being issued at. Every card is issued at a booth: one that
 * exists and issues that type of card.
 */
export async function requireIssuingBoothCode(
  boothId: string,
  boothType: SecurityBoothTypeValue
): Promise<string> {
  if (!boothId) {
    throw securityError('BAD_USER_INPUT', 'Cards can only be issued from a security booth.');
  }
  const booth = await SecurityBooths.findOneAsync({ _id: { $eq: boothId } });
  if (!booth) {
    throw securityError('NOT_FOUND', 'Booth not found.');
  }
  if (booth.boothType !== boothType) {
    throw securityError(
      'BAD_USER_INPUT',
      `${booth.name} does not issue a ${SecurityBoothTypeNames[boothType]}.`
    );
  }
  return booth.code;
}

/**
 * The next card number for a booth code: the code, the year and month (Karachi) and a count that
 * restarts every month, e.g. `BAG-2612-0042`. Counted by code rather than by booth, so a code
 * that moves to another booth carries on from where it was instead of repeating numbers.
 */
export async function nextCardNumber(boothCode: string, date: Date): Promise<string> {
  const [year, month] = formatKarachiDate(date).split('-');
  const period = `${year.slice(2)}${month}`;
  const result = await SecurityCardCounters.rawCollection().findOneAndUpdate(
    // Codes are unique ignoring case, so they are counted that way too.
    { _id: `${boothCode.toUpperCase()}-${period}` as any },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after' }
  );
  // Driver v5 returns the document, v6 a { value } wrapper.
  const doc = (result as { value?: { seq: number } | null })?.value ?? result;
  const { seq } = doc as unknown as { seq: number };
  return `${boothCode}-${period}-${String(seq).padStart(4, '0')}`;
}

// Card numbers are searched ignoring case, as booth codes are unique that way.
const CARD_NUMBER_COLLATION = { locale: 'en', strength: 2 };

/** The index behind searching cards and night stays by their card number. */
export async function ensureCardNumberIndexes() {
  for (const collection of [VisitorCards, VisitorStays]) {
    await collection
      .rawCollection()
      .createIndex({ cardNumber: 1 }, { collation: CARD_NUMBER_COLLATION, sparse: true });
  }
}

async function findByCardNumber<TDocument>(
  collection: { rawCollection(): any },
  cardNumber: string
): Promise<TDocument | null> {
  const trimmed = cardNumber.trim();
  if (!trimmed) return null;
  return collection
    .rawCollection()
    .findOne({ cardNumber: { $eq: trimmed } }, { collation: CARD_NUMBER_COLLATION });
}

/** The baggage or parking card with a card number, e.g. `BAG-2612-0042`, in any case. */
export const findVisitorCardByNumber = (cardNumber: string) =>
  findByCardNumber<VisitorCardDocument>(VisitorCards, cardNumber);

/** The night stay whose card has a card number, e.g. `NS-2612-0042`, in any case. */
export const findVisitorStayByNumber = (cardNumber: string) =>
  findByCardNumber<Record<string, unknown>>(VisitorStays, cardNumber);
