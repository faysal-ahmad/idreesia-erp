import { describe, expect, it } from 'vitest';

import { SecurityBoothTypes } from 'meteor/idreesia-common/constants/security';
import { SecurityBooths } from 'meteor/idreesia-common/server/collections/security';

import { createSecurityBooth, removeSecurityBooth, updateSecurityBooth } from './booths';

const user = { _id: 'u1' };

const codeOf = async (promise: Promise<unknown>) => {
  try {
    await promise;
    return 'ok';
  } catch (error) {
    return (error as { extensions?: { code?: string } }).extensions?.code;
  }
};

// Its name does for a code, where the test isn't about codes.
const nightStay = (name: string, code = name) =>
  createSecurityBooth({ name, code, boothType: SecurityBoothTypes.NIGHT_STAY_CARD }, user);

describe('createSecurityBooth', () => {
  it('adds a booth with its type and who added it', async () => {
    const booth = await nightStay('  Night Stay Counter ');
    expect(booth).toMatchObject({
      name: 'Night Stay Counter',
      boothType: SecurityBoothTypes.NIGHT_STAY_CARD,
      createdBy: 'u1',
      updatedBy: 'u1',
    });
  });

  it('refuses an empty name or an unknown type', async () => {
    expect(await codeOf(nightStay('   '))).toBe('BAD_USER_INPUT');
    expect(
      await codeOf(createSecurityBooth({ name: 'Gate', code: 'G', boothType: 'other' as any }, user))
    ).toBe('BAD_USER_INPUT');
  });

  it('refuses a name already in use, ignoring case', async () => {
    await nightStay('Main Gate');
    expect(
      await codeOf(
        createSecurityBooth({ name: 'main gate', code: 'MG', boothType: SecurityBoothTypes.PARKING_CARD }, user)
      )
    ).toBe('CONFLICT');
  });

  it('keeps the code, trimmed, and refuses an empty one', async () => {
    expect(await nightStay('Gate 1', ' G1 ')).toMatchObject({ code: 'G1' });
    expect(await codeOf(nightStay('Gate 2', '  '))).toBe('BAD_USER_INPUT');
  });

  it('refuses a code already in use, ignoring case', async () => {
    await nightStay('Gate 1', 'G1');
    expect(await codeOf(nightStay('Gate 2', 'g1'))).toBe('CONFLICT');
  });
});

describe('updateSecurityBooth', () => {
  it('changes the name and code and keeps its type', async () => {
    const booth = await nightStay('Gate 1');
    const updated = await updateSecurityBooth(booth!._id, { name: 'Gate One', code: 'G1' }, { _id: 'u2' });
    expect(updated).toMatchObject({
      name: 'Gate One',
      code: 'G1',
      boothType: SecurityBoothTypes.NIGHT_STAY_CARD,
      updatedBy: 'u2',
    });
  });

  it('allows keeping its own name but not taking another booth\'s', async () => {
    const a = await nightStay('Gate A');
    await nightStay('Gate B');
    expect(await codeOf(updateSecurityBooth(a!._id, { name: 'gate a', code: 'A' }, user))).toBe('ok');
    expect(await codeOf(updateSecurityBooth(a!._id, { name: 'Gate B', code: 'A' }, user))).toBe('CONFLICT');
  });

  it('allows keeping its own code but not an empty one or another booth\'s', async () => {
    const a = await nightStay('Gate A', 'A');
    await nightStay('Gate B', 'B');
    const update = (code: string) =>
      codeOf(updateSecurityBooth(a!._id, { name: 'Gate A', code }, user));
    expect(await update('a')).toBe('ok');
    expect(await update(' ')).toBe('BAD_USER_INPUT');
    expect(await update('b')).toBe('CONFLICT');
  });

  it('reports a missing booth', async () => {
    expect(await codeOf(updateSecurityBooth('missing', { name: 'X', code: 'X' }, user))).toBe('NOT_FOUND');
  });
});

describe('removeSecurityBooth', () => {
  it('deletes the booth', async () => {
    const booth = await nightStay('Gate 1');
    await removeSecurityBooth(booth!._id);
    expect(await SecurityBooths.findOneAsync(booth!._id)).toBeUndefined();
  });

  it('reports a missing booth', async () => {
    expect(await codeOf(removeSecurityBooth('missing'))).toBe('NOT_FOUND');
  });
});
