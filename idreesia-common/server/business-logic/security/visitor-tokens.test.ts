import { beforeEach, describe, expect, it } from 'vitest';

import {
  VehicleTypes,
  VisitorTokenStatus,
  VisitorTokenTypes,
} from 'meteor/idreesia-common/constants/security';
import { People } from 'meteor/idreesia-common/server/collections/common';
import { VisitorTokens } from 'meteor/idreesia-common/server/collections/security';

import {
  ensureVisitorTokenIndexes,
  findIssuedVisitorToken,
  cancelVisitorToken,
  issueVisitorToken,
  returnVisitorToken,
} from './visitor-tokens';

const user = { _id: 'u1' };

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
};

const bag = (visitorId: string, tokenNumber: string, baggageDetails?: string) =>
  issueVisitorToken(
    { visitorId, tokenType: VisitorTokenTypes.BAG, tokenNumber, baggageDetails },
    user
  );

const parking = (
  visitorId: string,
  tokenNumber: string,
  vehicleType: any = VehicleTypes.CAR,
  registrationNumber?: string
) =>
  issueVisitorToken(
    {
      visitorId,
      tokenType: VisitorTokenTypes.PARKING,
      tokenNumber,
      vehicleType,
      registrationNumber,
    },
    user
  );

beforeEach(async () => {
  await ensureVisitorTokenIndexes();
  await People.insertAsync({ _id: 'a', sharedData: { name: 'Ali' } } as any);
  await People.insertAsync({ _id: 'b', sharedData: { name: 'Bilal' } } as any);
});

describe('issueVisitorToken', () => {
  it('issues a bag token with its details and who issued it', async () => {
    const token = await bag('a', ' b-12 ', ' 1 black suitcase ');

    expect(token).toMatchObject({
      visitorId: 'a',
      tokenType: VisitorTokenTypes.BAG,
      tokenNumber: 'B-12',
      baggageDetails: '1 black suitcase',
      status: VisitorTokenStatus.ISSUED,
      issuedBy: 'u1',
    });
    expect(token.issuedAt).toBeInstanceOf(Date);
  });

  it('refuses a token that is already out, naming who holds it', async () => {
    await bag('a', 'B-12');

    await expect(bag('b', 'b-12')).rejects.toMatchObject({
      message: 'Bag token B-12 is already issued to Ali.',
      extensions: { code: 'CONFLICT' },
    });
  });

  it('keeps bag and parking numbers apart', async () => {
    await bag('a', '12');
    expect(await codeOf(parking('b', '12'))).toBe('ok');
  });

  it('reissues a token once it has been returned', async () => {
    const token = await bag('a', 'B-12');
    await VisitorTokens.updateAsync(token._id, {
      $set: { status: VisitorTokenStatus.RETURNED, returnedAt: new Date(), returnedBy: 'u1' },
    });

    expect(await codeOf(bag('b', 'B-12'))).toBe('ok');
  });

  it('lets one visitor hold several tokens of each type', async () => {
    await bag('a', 'B-1');
    await bag('a', 'B-2');
    await parking('a', 'P-1');
    await parking('a', 'P-2', VehicleTypes.BICYCLE);

    expect(await VisitorTokens.find({ visitorId: 'a' }).countAsync()).toBe(4);
  });

  it('enforces uniqueness in the database too', async () => {
    await bag('a', 'B-12');

    await expect(
      VisitorTokens.insertAsync({
        visitorId: 'b',
        tokenType: VisitorTokenTypes.BAG,
        tokenNumber: 'B-12',
        status: VisitorTokenStatus.ISSUED,
        issuedAt: new Date(),
        issuedBy: 'u1',
      } as any)
    ).rejects.toMatchObject({ code: 11000 });
  });

  it('records the vehicle and upper-cases its registration number', async () => {
    const token = await parking('a', 'p-7', VehicleTypes.MOTORCYCLE, ' lea-1234 ');

    expect(token).toMatchObject({
      tokenNumber: 'P-7',
      vehicleType: VehicleTypes.MOTORCYCLE,
      registrationNumber: 'LEA-1234',
    });
  });

  it('validates the fields for each token type', async () => {
    expect(await codeOf(bag('a', '  '))).toBe('BAD_USER_INPUT');
    expect(await codeOf(parking('a', 'P-1', null))).toBe('BAD_USER_INPUT');
    expect(await codeOf(parking('a', 'P-1', VehicleTypes.BICYCLE, 'ABC-1'))).toBe(
      'BAD_USER_INPUT'
    );
    expect(
      await codeOf(
        issueVisitorToken(
          {
            visitorId: 'a',
            tokenType: VisitorTokenTypes.PARKING,
            tokenNumber: 'P-1',
            vehicleType: VehicleTypes.CAR,
            baggageDetails: 'bag',
          },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(
      await codeOf(
        issueVisitorToken(
          {
            visitorId: 'a',
            tokenType: VisitorTokenTypes.BAG,
            tokenNumber: 'B-1',
            vehicleType: VehicleTypes.CAR,
          },
          user
        )
      )
    ).toBe('BAD_USER_INPUT');
    expect(await codeOf(bag('nobody', 'B-1'))).toBe('NOT_FOUND');
  });
});

describe('findIssuedVisitorToken', () => {
  it('finds only the outstanding token, by normalised number', async () => {
    const returned = await bag('a', 'B-12');
    await VisitorTokens.updateAsync(returned._id, {
      $set: { status: VisitorTokenStatus.RETURNED },
    });
    await bag('b', 'B-12');

    const found = await findIssuedVisitorToken(VisitorTokenTypes.BAG, ' b-12');
    expect(found?.visitorId).toBe('b');
    expect(await findIssuedVisitorToken(VisitorTokenTypes.PARKING, 'B-12')).toBeNull();
    expect(await findIssuedVisitorToken(VisitorTokenTypes.BAG, '')).toBeNull();
  });
});

describe('returnVisitorToken', () => {
  it('returns the token, recording who took it back, and frees its number', async () => {
    const token = await bag('a', 'B-12');

    const returned = await returnVisitorToken(token._id, VisitorTokenTypes.BAG, { _id: 'u2' });

    expect(returned.status).toBe(VisitorTokenStatus.RETURNED);
    expect(returned.returnedBy).toBe('u2');
    expect(returned.returnedAt).toBeInstanceOf(Date);
    expect(await findIssuedVisitorToken(VisitorTokenTypes.BAG, 'B-12')).toBeNull();
    expect(await codeOf(bag('b', 'B-12'))).toBe('ok');
  });

  it('refuses a token that has already been returned', async () => {
    const token = await bag('a', 'B-12');
    await returnVisitorToken(token._id, VisitorTokenTypes.BAG, user);

    expect(await codeOf(returnVisitorToken(token._id, VisitorTokenTypes.BAG, user))).toBe(
      'CONFLICT'
    );
  });

  it('only returns a token of the expected type', async () => {
    const token = await parking('a', 'P-1');

    expect(await codeOf(returnVisitorToken(token._id, VisitorTokenTypes.BAG, user))).toBe(
      'NOT_FOUND'
    );
    expect((await VisitorTokens.findOneAsync(token._id))?.status).toBe(
      VisitorTokenStatus.ISSUED
    );
  });

  it('reports a token that does not exist', async () => {
    expect(await codeOf(returnVisitorToken('nope', VisitorTokenTypes.PARKING, user))).toBe(
      'NOT_FOUND'
    );
  });
});

describe('cancelVisitorToken', () => {
  it('cancels the token, recording who cancelled it, and frees its number', async () => {
    const token = await parking('a', 'P-1');

    const cancelled = await cancelVisitorToken(token._id, VisitorTokenTypes.PARKING, {
      _id: 'u2',
    });

    expect(cancelled.status).toBe(VisitorTokenStatus.CANCELLED);
    expect(cancelled.cancelledBy).toBe('u2');
    expect(cancelled.cancelledAt).toBeInstanceOf(Date);
    expect(cancelled.returnedAt).toBeUndefined();
    expect(await codeOf(parking('b', 'P-1'))).toBe('ok');
  });

  it('only cancels an outstanding token', async () => {
    const returned = await bag('a', 'B-1');
    await returnVisitorToken(returned._id, VisitorTokenTypes.BAG, user);
    const cancelled = await bag('a', 'B-2');
    await cancelVisitorToken(cancelled._id, VisitorTokenTypes.BAG, user);

    expect(await codeOf(cancelVisitorToken(returned._id, VisitorTokenTypes.BAG, user))).toBe(
      'CONFLICT'
    );
    expect(await codeOf(returnVisitorToken(cancelled._id, VisitorTokenTypes.BAG, user))).toBe(
      'CONFLICT'
    );
  });

  it('only cancels a token of the expected type', async () => {
    const token = await bag('a', 'B-1');

    expect(await codeOf(cancelVisitorToken(token._id, VisitorTokenTypes.PARKING, user))).toBe(
      'NOT_FOUND'
    );
  });
});
