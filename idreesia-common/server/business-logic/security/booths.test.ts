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

const nightStay = (name: string) =>
  createSecurityBooth({ name, boothType: SecurityBoothTypes.NIGHT_STAY_CARD }, user);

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
      await codeOf(createSecurityBooth({ name: 'Gate', boothType: 'other' as any }, user))
    ).toBe('BAD_USER_INPUT');
  });

  it('refuses a name already in use, ignoring case', async () => {
    await nightStay('Main Gate');
    expect(
      await codeOf(
        createSecurityBooth({ name: 'main gate', boothType: SecurityBoothTypes.PARKING_TOKEN }, user)
      )
    ).toBe('CONFLICT');
  });
});

describe('updateSecurityBooth', () => {
  it('renames the booth and keeps its type', async () => {
    const booth = await nightStay('Gate 1');
    const updated = await updateSecurityBooth(booth!._id, 'Gate One', { _id: 'u2' });
    expect(updated).toMatchObject({
      name: 'Gate One',
      boothType: SecurityBoothTypes.NIGHT_STAY_CARD,
      updatedBy: 'u2',
    });
  });

  it('allows keeping its own name but not taking another booth\'s', async () => {
    const a = await nightStay('Gate A');
    await nightStay('Gate B');
    expect(await codeOf(updateSecurityBooth(a!._id, 'gate a', user))).toBe('ok');
    expect(await codeOf(updateSecurityBooth(a!._id, 'Gate B', user))).toBe('CONFLICT');
  });

  it('reports a missing booth', async () => {
    expect(await codeOf(updateSecurityBooth('missing', 'X', user))).toBe('NOT_FOUND');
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
