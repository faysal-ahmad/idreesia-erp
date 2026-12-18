import { beforeEach, describe, expect, it } from 'vitest';

import { AuditLogs } from 'meteor/idreesia-common/server/collections/common';
import {
  SecurityBooths,
  SecurityRestrictions,
  VisitorStays,
} from 'meteor/idreesia-common/server/collections/security';

import { createVisitorStay } from './visitor-stays';

const user = { _id: 'u1' };

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
};

const addStay = (visitorId: string, boothId = 'night') =>
  createVisitorStay({ visitorId, boothId, numOfDays: 1 }, user);

beforeEach(async () => {
  await SecurityBooths.insertAsync({
    _id: 'night',
    name: 'Night Stay Counter',
    code: 'NS',
    boothType: 'night-stay-card',
  } as any);
  await SecurityBooths.insertAsync({
    _id: 'bags',
    name: 'Bag Room',
    code: 'BAG',
    boothType: 'baggage-card',
  } as any);
});

describe('createVisitorStay', () => {
  it('records the booth and numbers the card', async () => {
    expect(await addStay('a')).toMatchObject({
      visitorId: 'a',
      boothId: 'night',
      cardNumber: expect.stringMatching(/^NS-\d{4}-0001$/),
    });
    expect(await addStay('b')).toMatchObject({
      cardNumber: expect.stringMatching(/^NS-\d{4}-0002$/),
    });
  });

  it('records when the stay was added and by whom', async () => {
    expect(await addStay('a')).toMatchObject({
      createdAt: expect.any(Date),
      createdBy: 'u1',
    });
  });

  it('refuses a second stay for the same date, without using up a number', async () => {
    await addStay('a');
    expect(await codeOf(addStay('a'))).toBe('CONFLICT');
    expect(await addStay('b')).toMatchObject({
      cardNumber: expect.stringMatching(/-0002$/),
    });
  });

  it('only adds stays at a night stay booth', async () => {
    expect(await codeOf(addStay('a', 'bags'))).toBe('BAD_USER_INPUT');
    expect(await codeOf(addStay('a', 'none'))).toBe('NOT_FOUND');
    expect(await codeOf(addStay('a', ''))).toBe('BAD_USER_INPUT');
    expect(await VisitorStays.find({}).countAsync()).toBe(0);
  });
});

describe('a visitor on the ban / watch list', () => {
  it('still gets the stay, and it is recorded against their entry', async () => {
    await SecurityRestrictions.insertAsync({
      _id: 'ban',
      personId: 'a',
      type: 'banned',
      reason: 'Fight',
      scope: 'all-premises',
      incidentIds: [],
      effectiveFrom: new Date(2000, 0, 1),
      status: 'active',
      version: 1,
    } as any);
    const stay = await addStay('a');
    expect(
      await AuditLogs.findOneAsync({
        entityId: 'ban',
        operationType: 'card-issued-despite-restriction',
      })
    ).toMatchObject({
      operationBy: 'u1',
      auditValues: expect.objectContaining({ cardKind: 'night-stay', cardId: stay?._id }),
    });
  });
});
