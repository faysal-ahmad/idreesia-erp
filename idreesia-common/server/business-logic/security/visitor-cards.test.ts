import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  VehicleTypes,
  VisitorCardStatus,
  VisitorCardTypes,
} from 'meteor/idreesia-common/constants/security';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { SecurityBooths, VisitorCards } from 'meteor/idreesia-common/server/collections/security';
import * as storage from 'meteor/idreesia-common/server/file-storage';
import { decodeAndNormalizeImage } from 'meteor/idreesia-common/server/business-logic/common/stored-images';

import {
  cancelVisitorCard,
  ensureVisitorCardIndexes,
  getPagedVisitorCards,
  issueVisitorCard,
  returnVisitorCard,
} from './visitor-cards';

vi.mock('meteor/idreesia-common/server/file-storage', async () =>
  import('meteor/idreesia-common/server/test-utils/file-storage-mock')
);
// sharp is not available in unit tests; the decode step is faked.
vi.mock(
  'meteor/idreesia-common/server/business-logic/common/stored-images',
  async importOriginal => ({
    ...(await importOriginal<object>()),
    decodeAndNormalizeImage: vi.fn(async () => Buffer.from('normalized')),
  })
);

const putFile = vi.mocked(storage.putFile);

const user = { _id: 'u1' };

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
};

const baggage = (visitorId: string, baggageDetails?: string) =>
  issueVisitorCard({ visitorId, boothId: 'bags', cardType: VisitorCardTypes.BAGGAGE, baggageDetails }, user);

const parking = (
  visitorId: string,
  vehicleType: any = VehicleTypes.CAR,
  registrationNumber?: string
) =>
  issueVisitorCard(
    {
      visitorId,
      boothId: 'park',
      cardType: VisitorCardTypes.PARKING,
      vehicleType,
      registrationNumber,
    },
    user
  );

beforeEach(async () => {
  putFile.mockClear();
  await ensureVisitorCardIndexes();
  await People.insertAsync({ _id: 'a', sharedData: { name: 'Ali' } } as any);
  await SecurityBooths.insertAsync({
    _id: 'park',
    name: 'Ground 2',
    code: 'PRK',
    boothType: 'parking-card',
  } as any);
  await SecurityBooths.insertAsync({
    _id: 'bags',
    name: 'Bag Room',
    code: 'BAG',
    boothType: 'baggage-card',
  } as any);
});

describe('issueVisitorCard', () => {
  it('issues a baggage card with its details and who issued it', async () => {
    const card = await baggage('a', ' 1 black suitcase ');

    expect(card).toMatchObject({
      visitorId: 'a',
      cardType: VisitorCardTypes.BAGGAGE,
      baggageDetails: '1 black suitcase',
      status: VisitorCardStatus.ISSUED,
      issuedBy: 'u1',
    });
    expect(card._id).toEqual(expect.any(String));
    expect(card.issuedAt).toBeInstanceOf(Date);
  });

  it('lets one visitor hold several cards of each type', async () => {
    await baggage('a');
    await baggage('a');
    await parking('a');
    await parking('a', VehicleTypes.BICYCLE);

    expect(await VisitorCards.find({ visitorId: 'a' }).countAsync()).toBe(4);
  });

  it('records the vehicle and upper-cases its registration number', async () => {
    const card = await parking('a', VehicleTypes.MOTORCYCLE, ' lea-1234 ');

    expect(card).toMatchObject({
      vehicleType: VehicleTypes.MOTORCYCLE,
      registrationNumber: 'LEA-1234',
    });
  });

  it('validates the fields for each card type', async () => {
    expect(await codeOf(parking('a', null))).toBe('BAD_USER_INPUT');
    expect(await codeOf(parking('a', VehicleTypes.BICYCLE, 'ABC-1'))).toBe('BAD_USER_INPUT');
    expect(
      await codeOf(
        issueVisitorCard(
          {
            visitorId: 'a',
            boothId: 'park',
            cardType: VisitorCardTypes.PARKING,
            vehicleType: VehicleTypes.CAR,
            baggageDetails: 'bag',
          },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(
      await codeOf(
        issueVisitorCard(
          {
            visitorId: 'a',
            boothId: 'bags',
            cardType: VisitorCardTypes.BAGGAGE,
            vehicleType: VehicleTypes.CAR,
          },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(await codeOf(baggage('nobody'))).toBe('NOT_FOUND');
  });
});

describe('issueVisitorCard photo', () => {
  const withPhoto = (cardType: any, extra: object = {}) =>
    issueVisitorCard(
      {
        visitorId: 'a',
        boothId: cardType === VisitorCardTypes.PARKING ? 'park' : 'bags',
        cardType,
        imageData: 'data',
        ...extra,
      },
      user
    );

  it('stores the photo under the card id and keeps its key', async () => {
    const card = await withPhoto(VisitorCardTypes.PARKING, { vehicleType: VehicleTypes.CAR });

    expect(putFile).toHaveBeenCalledTimes(1);
    const [key] = putFile.mock.calls[0] as unknown as [string];
    expect(key).toMatch(new RegExp(`^security-visitor-card-images/${card._id}/[^/]+\\.jpg$`));
    expect(card.imageKey).toBe(key);
  });

  it('issues without a photo when none is given', async () => {
    const card = await parking('a');

    expect(putFile).not.toHaveBeenCalled();
    expect(card.imageKey).toBeUndefined();
  });

  it('stores a photo of the baggage on a baggage card', async () => {
    const card = await withPhoto(VisitorCardTypes.BAGGAGE);

    expect(putFile).toHaveBeenCalledTimes(1);
    expect(card.imageKey).toMatch(new RegExp(`^security-visitor-card-images/${card._id}/`));
  });

  it('refuses an unreadable photo', async () => {
    vi.mocked(decodeAndNormalizeImage).mockRejectedValueOnce(
      new Error('The uploaded file is not a valid image.')
    );
    expect(
      await codeOf(withPhoto(VisitorCardTypes.PARKING, { vehicleType: VehicleTypes.CAR }))
    ).toBe('BAD_USER_INPUT');
    expect(putFile).not.toHaveBeenCalled();
    expect(await VisitorCards.find({}).countAsync()).toBe(0);
  });
});

describe('issueVisitorCard booth', () => {
  const issueAt = (boothId: string, cardType: any = VisitorCardTypes.PARKING) =>
    issueVisitorCard(
      {
        visitorId: 'a',
        boothId,
        cardType,
        vehicleType: cardType === VisitorCardTypes.PARKING ? VehicleTypes.CAR : undefined,
      },
      user
    );

  it('records the booth that issued the card', async () => {
    expect((await issueAt('park')).boothId).toBe('park');
    expect((await issueAt('bags', VisitorCardTypes.BAGGAGE)).boothId).toBe('bags');
  });

  it('numbers the card with the booth code', async () => {
    expect((await issueAt('park')).cardNumber).toMatch(/^PRK-\d{4}-0001$/);
    expect((await issueAt('park')).cardNumber).toMatch(/^PRK-\d{4}-0002$/);
    expect((await issueAt('bags', VisitorCardTypes.BAGGAGE)).cardNumber).toMatch(
      /^BAG-\d{4}-0001$/
    );
  });

  it('refuses a booth that does not issue that type of card, or does not exist', async () => {
    expect(await codeOf(issueAt('bags'))).toBe('BAD_USER_INPUT');
    expect(await codeOf(issueAt('none'))).toBe('NOT_FOUND');
    expect(await codeOf(issueAt(''))).toBe('BAD_USER_INPUT');
    expect(await VisitorCards.find({}).countAsync()).toBe(0);
  });
});

describe('getPagedVisitorCards', () => {
  it('pages one type of card, outstanding first, then newest first', async () => {
    const first = await parking('a');
    const second = await parking('a');
    const third = await parking('a');
    await baggage('a');
    await returnVisitorCard(third._id, VisitorCardTypes.PARKING, user);
    // Distinct issue times, oldest first.
    for (const [i, card] of [first, second, third].entries()) {
      await VisitorCards.updateAsync(card._id, { $set: { issuedAt: new Date(2026, 0, i + 1) } });
    }

    const page = await getPagedVisitorCards({
      visitorId: 'a',
      cardType: VisitorCardTypes.PARKING,
      pageIndex: 0,
      pageSize: 2,
    });
    expect(page.totalResults).toBe(3);
    expect(page.data.map(card => card._id)).toEqual([second._id, first._id]);

    const next = await getPagedVisitorCards({
      visitorId: 'a',
      cardType: VisitorCardTypes.PARKING,
      pageIndex: 1,
      pageSize: 2,
    });
    expect(next.data.map(card => card._id)).toEqual([third._id]);
  });
});

describe('returnVisitorCard', () => {
  it('returns the card, recording who took it back', async () => {
    const card = await baggage('a');

    const returned = await returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, { _id: 'u2' });

    expect(returned.status).toBe(VisitorCardStatus.RETURNED);
    expect(returned.returnedBy).toBe('u2');
    expect(returned.returnedAt).toBeInstanceOf(Date);
  });

  it('refuses a card that has already been returned', async () => {
    const card = await baggage('a');
    await returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user);

    expect(await codeOf(returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user))).toBe(
      'CONFLICT'
    );
  });

  it('only returns a card of the expected type', async () => {
    const card = await parking('a');

    expect(await codeOf(returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user))).toBe(
      'NOT_FOUND'
    );
    expect((await VisitorCards.findOneAsync(card._id))?.status).toBe(VisitorCardStatus.ISSUED);
  });

  it('reports a card that does not exist', async () => {
    expect(await codeOf(returnVisitorCard('nope', VisitorCardTypes.PARKING, user))).toBe(
      'NOT_FOUND'
    );
  });
});

describe('returnVisitorCard to someone else', () => {
  it('keeps the name, CNIC and photo of whoever collected it', async () => {
    const card = await baggage('a');

    const returned = await returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user, {
      name: ' Hamid ',
      cnicNumber: '35201-1234567-1',
      imageData: 'data',
    });

    expect(returned).toMatchObject({
      status: VisitorCardStatus.RETURNED,
      returnedToName: 'Hamid',
      returnedToCnicNumber: '35201-1234567-1',
    });
    expect(returned.returnedToImageKey).toMatch(
      new RegExp(`^security-visitor-card-images/${card._id}/`)
    );
  });

  it('keeps nothing extra when the visitor collects it', async () => {
    const card = await baggage('a');

    const returned = await returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user);

    expect(returned.returnedToName).toBeUndefined();
    expect(returned.returnedToCnicNumber).toBeUndefined();
    expect(returned.returnedToImageKey).toBeUndefined();
    expect(putFile).not.toHaveBeenCalled();
  });

  it('refuses a malformed CNIC', async () => {
    const card = await baggage('a');

    expect(
      await codeOf(
        returnVisitorCard(card._id, VisitorCardTypes.BAGGAGE, user, { cnicNumber: '123' })
      )
    ).toBe('BAD_USER_INPUT');
    expect((await VisitorCards.findOneAsync(card._id))?.status).toBe(VisitorCardStatus.ISSUED);
  });
});

describe('cancelVisitorCard', () => {
  it('cancels the card, recording who cancelled it', async () => {
    const card = await parking('a');

    const cancelled = await cancelVisitorCard(card._id, VisitorCardTypes.PARKING, {
      _id: 'u2',
    });

    expect(cancelled.status).toBe(VisitorCardStatus.CANCELLED);
    expect(cancelled.cancelledBy).toBe('u2');
    expect(cancelled.cancelledAt).toBeInstanceOf(Date);
    expect(cancelled.returnedAt).toBeUndefined();
  });

  it('only cancels an outstanding card', async () => {
    const returned = await baggage('a');
    await returnVisitorCard(returned._id, VisitorCardTypes.BAGGAGE, user);
    const cancelled = await baggage('a');
    await cancelVisitorCard(cancelled._id, VisitorCardTypes.BAGGAGE, user);

    expect(await codeOf(cancelVisitorCard(returned._id, VisitorCardTypes.BAGGAGE, user))).toBe(
      'CONFLICT'
    );
    expect(await codeOf(returnVisitorCard(cancelled._id, VisitorCardTypes.BAGGAGE, user))).toBe(
      'CONFLICT'
    );
  });

  it('only cancels a card of the expected type', async () => {
    const card = await baggage('a');

    expect(await codeOf(cancelVisitorCard(card._id, VisitorCardTypes.PARKING, user))).toBe(
      'NOT_FOUND'
    );
  });
});
