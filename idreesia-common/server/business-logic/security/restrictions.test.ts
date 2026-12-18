import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SECURITY_RESTRICTION_OVERRIDE_OPERATION } from 'meteor/idreesia-common/constants/security';
import { AuditLogs, People } from 'meteor/idreesia-common/server/collections/common';
import { SecurityIncidents } from 'meteor/idreesia-common/server/collections/security';

import {
  checkSecurityRestrictions as check,
  createSecurityRestriction as create,
  getSecurityRestrictionOverrides as getOverrides,
  liftSecurityRestriction as lift,
  normalizeCnic,
  normalizePhone,
  recordSecurityRestrictionOverrides as recordOverrides,
  searchSecurityRestrictions as search,
  securityRestrictionState as stateOf,
  updateSecurityRestriction as update,
} from './restrictions';

const user = { _id: 'u1' };
const all = { canSeeRestricted: true };
const limited = { canSeeRestricted: false };

const banned = (extra: Record<string, unknown> = {}) => ({
  type: 'banned',
  reason: 'Started a fight at the langar.',
  scope: 'all-premises',
  ...extra,
});

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2024-06-15T10:00:00Z'));
  await People.insertAsync({
    _id: 'ali',
    isVisitor: true,
    sharedData: {
      name: 'Ali Raza',
      cnicNumber: '35202-1234567-1',
      contactNumber1: '0300-1234567',
    },
  } as any);
  await People.insertAsync({
    _id: 'other',
    isVisitor: true,
    sharedData: { name: 'Bilal', cnicNumber: '35202-7654321-9', contactNumber1: '0321-7654321' },
  } as any);
  // Bare incidents: only their visibility matters here.
  const incidents = SecurityIncidents.rawCollection() as any;
  await incidents.insertOne({ _id: 'inc', isRestricted: false });
  await incidents.insertOne({ _id: 'secret', isRestricted: true });
});

afterEach(() => {
  vi.useRealTimers();
});

describe('normalising', () => {
  it('keeps a CNIC as its 13 digits and a phone as its last 10', () => {
    expect(normalizeCnic('35202-1234567-1')).toBe('3520212345671');
    expect(normalizeCnic('00000-0000000-0')).toBeNull();
    expect(normalizeCnic('35202')).toBeNull();
    expect(normalizePhone('0300-1234567')).toBe('3001234567');
    expect(normalizePhone('+92 300 1234567')).toBe('3001234567');
    expect(normalizePhone('021')).toBeNull();
  });
});

describe('createSecurityRestriction', () => {
  it('bans a person on record, matched by the CNIC and phones on their record', async () => {
    const entry = await create(banned({ personId: 'ali', name: 'ignored' }), all, user);
    expect(entry).toMatchObject({
      personId: 'ali',
      cnicDigits: '3520212345671',
      phoneDigits: ['3001234567'],
      status: 'active',
      version: 1,
      incidentIds: [],
    });
    expect(entry?.name).toBeUndefined();
    expect(entry?.effectiveFrom).toEqual(new Date(2024, 5, 15));
    const log = await AuditLogs.findOneAsync({ entityId: entry?._id });
    expect(log?.operationType).toBe('create');
  });

  it('needs a CNIC or phone for someone not on record', async () => {
    await expect(create(banned({ name: 'Stranger' }), all, user)).rejects.toThrow(
      'Enter their CNIC or phone number'
    );
    await expect(
      create(banned({ name: 'Stranger', cnicNumber: '123' }), all, user)
    ).rejects.toThrow('CNIC number is not valid');
    const entry = await create(
      banned({ name: 'Stranger', phoneNumber: '+92 333 1112222' }),
      all,
      user
    );
    expect(entry).toMatchObject({ name: 'Stranger', phoneDigits: ['3331112222'] });
  });

  it('checks the type, scope, reason, dates and incidents', async () => {
    await expect(create(banned({ personId: 'ali', type: 'x' }), all, user)).rejects.toThrow(
      'banned or watched'
    );
    await expect(create(banned({ personId: 'ali', scope: 'x' }), all, user)).rejects.toThrow(
      'where the restriction applies'
    );
    await expect(create(banned({ personId: 'ali', reason: ' ' }), all, user)).rejects.toThrow(
      'reason'
    );
    await expect(
      create(
        banned({ personId: 'ali', effectiveFrom: '2024-06-20', effectiveTo: '2024-06-10' }),
        all,
        user
      )
    ).rejects.toThrow('end date');
    await expect(create(banned({ personId: 'nobody' }), all, user)).rejects.toThrow('not found');
    // A restricted incident can only be linked by someone who can see it.
    await expect(
      create(banned({ personId: 'ali', incidentIds: ['secret'] }), limited, user)
    ).rejects.toThrow('incident was not found');
    const entry = await create(banned({ personId: 'ali', incidentIds: ['inc', 'secret'] }), all, user);
    expect(entry?.incidentIds).toEqual(['inc', 'secret']);
  });
});

describe('the state of an entry', () => {
  it('is upcoming, active, expired or lifted', () => {
    const now = new Date('2024-06-15T10:00:00Z');
    const base = { status: 'active', effectiveFrom: new Date('2024-06-01') };
    expect(stateOf({ ...base, effectiveTo: null }, now)).toBe('active');
    expect(stateOf({ ...base, effectiveFrom: new Date('2024-07-01') }, now)).toBe('upcoming');
    expect(stateOf({ ...base, effectiveTo: new Date('2024-06-10') }, now)).toBe('expired');
    expect(stateOf({ ...base, status: 'lifted' }, now)).toBe('lifted');
  });
});

describe('checkSecurityRestrictions', () => {
  it('matches by person, by CNIC and by phone, banned entries first', async () => {
    const watch = await create(
      { type: 'watch', reason: 'Seen arguing.', scope: 'events-only', name: 'Ali', phoneNumber: '03001234567' },
      all,
      user
    );
    const ban = await create(banned({ personId: 'ali' }), all, user);

    const byPerson = await check({ personId: 'ali' });
    expect(byPerson.map(match => [match._id, match.matchedBy])).toEqual([
      [ban?._id, 'person'],
      [watch?._id, 'phone'],
    ]);

    // Someone not registered yet, scanned at a booth.
    const byCnic = await check({ cnicNumber: '35202-1234567-1' });
    expect(byCnic.map(match => [match._id, match.matchedBy])).toEqual([[ban?._id, 'cnic']]);

    const byPhone = await check({ phoneNumbers: ['+92 300 1234567'] });
    expect(byPhone.map(match => match._id).sort()).toEqual([ban?._id, watch?._id].sort());

    expect(await check({ personId: 'other' })).toEqual([]);
    expect(await check({})).toEqual([]);
  });

  it('ignores entries that are lifted, expired or not yet in force', async () => {
    const lifted = await create(banned({ personId: 'ali' }), all, user);
    await lift(lifted!._id, 'Apologised.', user);
    await create(banned({ personId: 'ali', effectiveFrom: '2024-07-01' }), all, user);
    await create(
      banned({ personId: 'ali', effectiveFrom: '2024-06-01', effectiveTo: '2024-06-14' }),
      all,
      user
    );
    expect(await check({ personId: 'ali' })).toEqual([]);
    // The end date counts to the end of its day.
    await create(banned({ personId: 'ali', effectiveTo: '2024-06-15' }), all, user);
    expect(await check({ personId: 'ali' })).toHaveLength(1);
  });
});

describe('recording cards issued anyway', () => {
  it('writes an entry to each matching restriction', async () => {
    const ban = await create(banned({ personId: 'ali' }), all, user);
    const count = await recordOverrides(
      { personId: 'ali', cardKind: 'night-stay', cardId: 'stay1', cardNumber: 'NS-2406-1', boothId: 'b1' },
      { _id: 'guard' }
    );
    expect(count).toBe(1);
    expect(
      await recordOverrides({ personId: 'other', cardKind: 'baggage', cardId: 'c2' }, user)
    ).toBe(0);
    const overrides = await getOverrides(ban!._id);
    expect(overrides).toEqual([
      expect.objectContaining({
        by: 'guard',
        cardKind: 'night-stay',
        cardId: 'stay1',
        cardNumber: 'NS-2406-1',
        boothId: 'b1',
      }),
    ]);
    const logs = await AuditLogs.find({
      operationType: SECURITY_RESTRICTION_OVERRIDE_OPERATION,
    }).countAsync();
    expect(logs).toBe(1);
  });
});

describe('changing and lifting', () => {
  it('updates with the version, and not after it is lifted', async () => {
    const entry = await create(banned({ personId: 'ali' }), all, user);
    await expect(
      update(entry!._id, 5, banned({ personId: 'ali', type: 'watch' }), all, user)
    ).rejects.toThrow('changed by someone else');
    const changed = await update(
      entry!._id,
      1,
      banned({ name: 'Ali R', cnicNumber: '35202-1234567-1', type: 'watch' }),
      all,
      user
    );
    expect(changed).toMatchObject({ type: 'watch', name: 'Ali R', version: 2 });
    expect(changed?.personId).toBeUndefined();

    await expect(lift(entry!._id, ' ', user)).rejects.toThrow('why');
    const lifted = await lift(entry!._id, 'Apologised.', user);
    expect(lifted).toMatchObject({ status: 'lifted', liftedReason: 'Apologised.', liftedBy: 'u1' });
    await expect(lift(entry!._id, 'Again', user)).rejects.toThrow('already been lifted');
    await expect(
      update(entry!._id, 3, banned({ personId: 'ali' }), all, user)
    ).rejects.toThrow('lifted');
  });

  it('keeps linked incidents the user can not see', async () => {
    const entry = await create(banned({ personId: 'ali', incidentIds: ['secret'] }), all, user);
    const changed = await update(
      entry!._id,
      1,
      banned({ personId: 'ali', incidentIds: ['secret', 'inc'] }),
      limited,
      user
    );
    expect(changed?.incidentIds).toEqual(['secret', 'inc']);
  });
});

describe('searchSecurityRestrictions', () => {
  it('filters by state, type and text, including the name on a person record', async () => {
    await create(banned({ personId: 'ali' }), all, user);
    await create(
      { type: 'watch', reason: 'r', scope: 'all-premises', name: 'Kamran', cnicNumber: '61101-1111111-1' },
      all,
      user
    );
    const lifted = await create(banned({ personId: 'other' }), all, user);
    await lift(lifted!._id, 'done', user);

    expect((await search({ state: 'active' })).totalResults).toBe(2);
    expect((await search({ state: 'lifted' })).data.map(entry => entry._id)).toEqual([lifted!._id]);
    expect((await search({ type: 'watch' })).totalResults).toBe(1);
    expect((await search({ text: 'ali raz' })).data.map(entry => entry.personId)).toEqual(['ali']);
    expect((await search({ text: '6110111111111' })).totalResults).toBe(1);
    expect((await search({ text: 'kamran' })).totalResults).toBe(1);
    await expect(search({ state: 'bogus' })).rejects.toThrow('not a known state');
  });
});
